import type { LiveServices } from "./publish/live";
import { publishAction, rehearsalAccess } from "./publish/jobs";
import { productionAllowed, ownerProfile } from "./paths";
import { queue } from "./advisories";
import { described } from "./editorial";
import sharp from "sharp";
import { createServer, type IncomingMessage } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { z } from "zod";
import { initialize, type Store } from "./db";
import { owner, Sessions, guard } from "./auth";
import { compile, previewMedia } from "./bundle";
import { graph } from "./graph";
import { clean } from "./model";
import {
  newProject,
  table,
  derivative,
  experiment,
  verifyDoc,
  preset,
} from "./engineering";
import { installed, suggest, ask } from "./assistant";
import { health } from "./quality";
import { operations } from "./operations";
import { encryptedCopies } from "./backup";
import { create } from "./create";
import { upload } from "./files";
import { compose } from "./project";
import { blob, hash } from "./paths";
export function state(db: Store, preview: number) {
  const docs = described(db.all()),
    relations = graph(docs);
  const report = health(docs);
  return {
    docs,
    approved: db
      .all("approved")
      .filter(
        (d) =>
          d.state !== "withdrawn" &&
          [
            "project",
            "measurement",
            "media",
            "demo",
            "story",
            "evidence",
            "role",
            "resume",
            "node",
            "knowledge",
            "profile",
          ].includes(d.kind),
      ),
    ...relations,
    preview,
    missing: report.errors,
    profile: ownerProfile ? "Owner" : "Review only",
    canPublish: productionAllowed(),
    warnings: report.warnings,
    queue: queue(db, docs, report.warnings, relations.edges),
    activity: db.db
      .prepare("SELECT * FROM activity ORDER BY sequence DESC LIMIT 40")
      .all(),
    releases: db.db
      .prepare("SELECT id,created,status FROM releases ORDER BY created DESC")
      .all(),
    encryptedCopies: encryptedCopies(db.dir),
    backups: db.db.prepare("SELECT * FROM backups ORDER BY created DESC").all(),
  };
}
async function parse(req: IncomingMessage) {
  const chunks: Buffer[] = [];
  let n = 0;
  for await (const chunk of req) {
    n += chunk.length;
    if (n > 36 * 1024 * 1024) throw Error("File too large");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
export async function action(
  db: Store,
  input: Record<string, unknown>,
  preview: number,
  services?: LiveServices,
) {
  const key = String(input.key),
    base = Number(input.base);
  switch (input.action) {
    case "publisher":
      return publishAction(db, input.payload, false, services);
    case "create":
      return create(db, clean(input as unknown as Parameters<typeof clean>[0]));
    case "upload":
      return upload(
        db,
        String(input.name),
        Buffer.from(String(input.value), "base64"),
        String(input.category),
        input.replace ? String(input.replace) : undefined,
        base,
      );
    case "state":
      return state(db, preview);
    case "history":
      return db.history(key);
    case "restore":
      return db.restore(key, base, Number(input.revision));
    case "models":
      return installed();
    case "suggest":
      return suggest(input.request);
    case "ask":
      return ask(compose(db).records, String(input.q));
    case "project":
      return newProject(
        db,
        input.data,
        input.copy ? String(input.copy) : undefined,
      );
    case "trial":
      return experiment(db.all(), db.get(key).id);
    case "preset":
      return preset(db.all(), db.get(key).data);
    case "columns": {
      const t = table(db, db.get(key));
      return { keys: t.keys, rows: t.rows.slice(0, 6), count: t.rows.length };
    }
    case "plot":
      return derivative(db, db.all(), db.get(key).data);
    case "transition":
      if (input.state === "approved") verifyDoc(db, db.get(key));
      db.transition(
        key,
        base,
        z
          .enum(["draft", "review", "approved", "archived", "withdrawn"])
          .parse(input.state),
        input.checked === true,
      );
      return true;
    case "save": {
      const d = db.get(key),
        v = z.record(z.string(), z.unknown()).parse(input.data);
      const locked: Record<string, string[]> = {
        media: [
          "hash",
          "webHash",
          "bytes",
          "webBytes",
          "path",
          "format",
          "category",
        ],
        resume: ["pdfPath", "downloadFilename"],
        challenge: ["model"],
        demo: ["model"],
        seo: ["path"],
        project: ["template"],
      };
      for (const k of locked[d.kind] ?? [])
        if (v[k] !== d.data[k]) throw Error("Protected field " + k);
      return db.save(
        [{ ...clean({ ...d, data: v }), base }],
        String(input.summary || "Manual save"),
      );
    }
    default:
      return operations(db, input);
  }
}
const mime: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
  svg: "image/svg+xml",
  mp4: "video/mp4",
  ttf: "font/ttf",
};
export async function serve(
  db: Store,
  admin = 3700,
  preview = 3701,
  mode = "both",
  services?: LiveServices,
) {
  const sessions = new Sessions(owner(db.dir), "gs_" + admin, db.dir);
  const servers = [];
  for (const isPreview of [false, true]) {
    if ((mode === "studio" && isPreview) || (mode === "preview" && !isPreview))
      continue;
    const port = isPreview ? preview : admin;
    const bundle = await compile(isPreview);
    const server = createServer(async (req, res) => {
      const end = (
        body: string | Uint8Array,
        type = "application/json",
        status = 200,
      ) => {
        res.writeHead(status, { "Content-Type": type });
        res.end(body);
      };
      res.setHeader("Cache-Control", "private, no-store");
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Referrer-Policy", "no-referrer");
      res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; object-src 'self'; frame-src 'self' http://localhost:" +
          preview +
          " http://127.0.0.1:" +
          preview +
          "; frame-ancestors " +
          (isPreview
            ? "http://localhost:" + admin + " http://127.0.0.1:" + admin
            : "'self'") +
          "; base-uri 'none'; form-action 'none'",
      );
      const deny = () =>
        end('{"error":"Unlock Studio to continue"}', "application/json", 403);
      if (!guard(req, port)) return deny();
      try {
        const url = new URL(req.url!, "http://localhost"),
          p = url.pathname;
        if (p === "/api/manage" && req.method === "POST") {
          const data = await parse(req);
          if (
            !process.env.STUDIO_CONTROL ||
            data.nonce !== process.env.STUDIO_CONTROL
          )
            return deny();
          if (data.stop) {
            res.once("finish", () => {
              server.close();
              server.closeIdleConnections();
            });
          }
          return end(JSON.stringify({ pid: process.pid, isPreview }));
        }
        if (req.method === "POST" && !isPreview && p === "/api/action") {
          const data = await parse(req);
          if (data.action === "login") {
            sessions.login(String(data.value), res);
            return end("true");
          }
          if (!sessions.valid(req, data.action === "logout")) return deny();
          if (data.action === "openRehearsal") {
            const access = await rehearsalAccess(db, data.job);
            res.setHeader(
              "Set-Cookie",
              "lab_" +
                access.port +
                "=" +
                access.ticket +
                "; Max-Age=300; Path=/; HttpOnly; SameSite=Strict",
            );
            return end(JSON.stringify(access.url));
          }
          if (data.action === "logout") {
            const cookies = (req.headers.cookie || "")
              .split(/; */)
              .filter((c) => /^lab_\d+=/.test(c))
              .map(
                (c) =>
                  c.split("=")[0] +
                  "=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict",
              );
            if (cookies.length) res.setHeader("Set-Cookie", cookies);
            return end("true");
          }
          return end(JSON.stringify(await action(db, data, preview, services)));
        }
        if (req.method !== "GET") return deny();
        if (p === "/app.js") return end(bundle.js, "text/javascript");
        if (p === "/app.css") return end(bundle.css, "text/css");
        if (/^\/fonts\/(man|bold|mono)\.ttf$/.test(p))
          return end(readFileSync("public" + p), "font/ttf");
        if (p === "/favicon.ico" || p === "/icon.svg")
          return end(readFileSync("src/app/icon.svg"), "image/svg+xml");
        if (
          isPreview &&
          /^\/(?:images|projects|figures|resumes)\/[a-zA-Z0-9_./-]+\.[a-zA-Z0-9]+$/.test(
            p,
          ) &&
          !p.includes("..") &&
          existsSync("public" + p)
        )
          return end(
            readFileSync("public" + p),
            mime[p.split(".").at(-1)!] || "application/octet-stream",
          );
        // WebKit may fetch video ranges without cookies. Only the checked-in
        // public movie is served here. Studio uploads stay behind /api/.
        const media = isPreview && previewMedia.get(p);
        if (media && p === "/media/tour.mp4") {
          const bytes = readFileSync(media);
          res.setHeader("Accept-Ranges", "bytes");
          if (!req.headers.range) {
            res.setHeader("Content-Length", bytes.length);
            return end(bytes, mime.mp4);
          }
          // Browsers request individual byte ranges to seek between chapters.
          const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
          const start = Number(range?.[1]);
          const last = bytes.length - 1;
          const stop = range?.[2] ? Math.min(Number(range[2]), last) : last;
          if (!range || start > stop) {
            res.setHeader("Content-Range", "bytes */" + bytes.length);
            return end("", mime.mp4, 416);
          }
          res.setHeader(
            "Content-Range",
            `bytes ${start}-${stop}/${bytes.length}`,
          );
          res.setHeader("Content-Length", stop - start + 1);
          return end(bytes.subarray(start, stop + 1), mime.mp4, 206);
        }
        if (p.startsWith("/api/")) {
          if (!sessions.valid(req)) return deny();
          if (media) return end(readFileSync(media), mime.webp);
          if (isPreview && p === "/api/preview") {
            const version =
              url.searchParams.get("mode") === "approved"
                ? "approved"
                : url.searchParams.get("mode") === "live"
                  ? "live"
                  : "draft";
            const { records, assets } = compose(
              db,
              version,
              url.searchParams.get("selected") || "",
            );
            const content = JSON.parse(JSON.stringify(records), (_, v) =>
              typeof v === "string" &&
              assets.has(v) &&
              (!existsSync("public" + v) ||
                v.startsWith("/resumes/") ||
                hash(readFileSync("public" + v)) !== assets.get(v))
                ? "/api/file/" + assets.get(v) + "/" + v.split("/").at(-1)
                : v,
            );
            return end(JSON.stringify({ __records: content }));
          }
          if (isPreview && p.startsWith("/api/file/")) {
            const id = p.split("/")[3];
            const asset = [
              ...db.all(),
              ...db.all("approved"),
              ...db
                .all("live")
                .filter(
                  (d) =>
                    !db.db
                      .prepare("SELECT key FROM withdrawals WHERE key=?")
                      .get(d.key),
                ),
            ].find((d) => d.kind === "media" && d.data.webHash === id);
            if (!asset) return deny();
            return end(
              blob(db.dir, id),
              mime[String(asset.data.format)] || "application/octet-stream",
            );
          }
          if (p.startsWith("/api/thumb/")) {
            const d = db.get("media:" + p.slice(11)),
              b = blob(db.dir, d.data.webHash);
            if (d.data.format === "svg") return end(b, "image/svg+xml");
            return end(
              await sharp(b)
                .resize(340, 220, { fit: "inside" })
                .webp()
                .toBuffer(),
              "image/webp",
            );
          }
          if (p.startsWith("/api/media/")) {
            const d = db.get("media:" + p.slice(11));
            return end(
              blob(db.dir, d.data.webHash),
              mime[String(d.data.format)] || "application/octet-stream",
            );
          }
          return deny();
        }
        return end(
          '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>G Shankar ' +
            (isPreview ? "Private preview" : "Studio") +
            '</title><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/app.css"><script defer src="/app.js"></script></head><body><div id="root"></div></body></html>',
          "text/html; charset=utf-8",
        );
      } catch (e) {
        const message = (e as Error).message;
        return end(
          JSON.stringify({
            error: /[A-Z]:[\\/]/i.test(message)
              ? "Local file error. Check private storage."
              : message.slice(0, 600),
          }),
          "application/json",
          400,
        );
      }
    });
    await new Promise<void>((done, reject) => {
      server.once("error", reject);
      server.listen(port, "127.0.0.1", done);
    });
    servers.push(server);
  }
  return servers;
}
export function start() {
  const db = initialize();
  return serve(
    db,
    Number(process.env.STUDIO_PORT || 3700),
    Number(process.env.PREVIEW_PORT || 3701),
    process.argv[3],
  );
}
