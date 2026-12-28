import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  lstatSync,
  readdirSync,
} from "node:fs";
import { dirname } from "node:path";
import { z } from "zod";
import { child, hash, json, localPort, root, write } from "../paths";
import { compose, emit } from "../project";
import { graph } from "../graph";
import { route, type Doc } from "../model";
import type { Store } from "../db";
import allowed from "./allow.json";

export const destinations = z.enum(["local", "review", "beta"]);
export type Destination = z.infer<typeof destinations>;
export type Target = {
  environment: Destination;
  provider: "simulation" | "vercel";
  host: string;
  project: string;
  team: string;
  name: string;
};
export const simulation = (environment: Destination): Target => ({
  environment,
  provider: "simulation",
  host:
    environment === "local"
      ? "localhost:" + localPort
      : environment + ".night-sky.invalid",
  team: "local-only",
  project: "rehearsal",
  name: "Local simulation",
});
export type Index = Record<string, { hash: string; bytes: number }>;
export type Entry = { key: string; rev: number; page: string; summary: string };
export type Changes = ReturnType<typeof changes>;
export function changes(from: Entry[], to: Entry[]) {
  const map = new Map(from.map((x) => [x.key, x])),
    next = new Map(to.map((x) => [x.key, x]));
  return [...new Set([...map.keys(), ...next.keys()])].flatMap((key) => {
    const a = map.get(key),
      b = next.get(key);
    if (a?.rev === b?.rev) return [];
    return [
      {
        key,
        action: !a ? "Added" : !b ? "Removed" : "Updated",
        page: (b || a)!.page,
        from: a?.rev,
        to: b?.rev,
        summary: b?.summary || a?.summary,
      },
    ];
  });
}
export function entries(docs: Doc[]): Entry[] {
  return docs
    .map((d) => ({
      key: d.key,
      rev: d.rev,
      page: route(d).split("#")[0],
      summary: String(
        d.data.title || d.data.label || d.data.name || d.data.path || d.id,
      ),
    }))
    .sort((a, b) => a.key.localeCompare(b.key, "en"));
}
export function snapshot(db: Store) {
  const data = compose(db);
  for (const key of [
    "role:robotics",
    "role:ai",
    "story:contact-story",
    "story:investigation",
    "measurement:latency-base",
    "measurement:latency-corrected",
    "measurement:stop-error",
  ]) {
    if (!data.docs.some((d) => d.key === key))
      throw Error(
        "Required public record missing. Review the Phase 7 migration and withdrawals. " +
          key,
      );
  }
  const rows = entries(data.docs);
  const { edges } = graph(data.docs);
  const media = data.docs.filter((d) => d.kind === "media");
  const unused: string[] = [];
  for (const m of media) {
    const p = String(m.data.path);
    if (!m.data.distribution) throw Error("Distribution blocked for " + m.id);
    if (
      !edges.some((e) => e.target === m.key) &&
      !["fonts", "figures", "resumes"].includes(String(m.data.category)) &&
      data.assets.delete(p)
    )
      unused.push(p);
  }
  for (const d of data.docs.filter((x) => x.kind === "measurement"))
    if (
      !d.data.verified ||
      !d.data.distribution ||
      !d.data.source ||
      !d.data.revision ||
      !d.data.conditions ||
      d.data.classification === "Unverified draft"
    )
      throw Error("Measurement needs evidence and permission");
  const routes = [
    "/",
    "/about",
    "/education-skills",
    "/experience",
    "/projects",
    "/achievements",
    "/publications",
    "/journal",
    "/work/robotics",
    "/work/ai",
    ...data.docs
      .filter((d) => ["project", "article"].includes(d.kind))
      .map((d) =>
        d.kind === "project" ? "/projects/" + d.id : "/articles/" + d.id,
      ),
  ];
  const revision = hash(JSON.stringify([rows, data.records, [...data.assets]]));
  const withdrawals = db.db
    .prepare("SELECT key,updated FROM withdrawals ORDER BY key")
    .all();
  return { data, rows, edges, unused, routes, revision, withdrawals };
}
export function privateMarkers(docs: Doc[]) {
  return [
    "GS_PRIVATE_CANARY",
    "owner.key",
    "/api/action",
    "Unlock your workspace",
    "GShankarStudio",
    "studio.sqlite",
    "/api/preview",
    "gs_session=",
    "STUDIO_HOME",
    "PRIVATE_SAMPLE_MARKER",
    ...docs
      .filter((d) => d.kind === "article" && !d.approved)
      .flatMap((d) => [d.id, String(d.data.title)])
      .filter((s) => s.length > 6),
  ];
}
export function inspectText(text: string, markers: string[]) {
  if (
    markers.some((s) => text.includes(s)) ||
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[a-zA-Z0-9]{36}|github_pat_[\w]{30,}|sb_secret_[\w-]{20,}|vcp_[\w-]{20,}|[A-Za-z]:[\\/]+(?:Users|Project|Windows|Program Files)[\\/]+|\.env\.local\s*=|VERCEL_TOKEN\s*=|<!--\s*(?:internal|private)/i.test(
      text,
    )
  )
    throw Error("Private marker detected");
}
export function index(dir: string, blocked: string[], build = false): Index {
  const inventory: Index = {};
  function visit(where: string, rel: string) {
    for (const name of readdirSync(where).sort()) {
      const file = child(where, name),
        key = rel + name;
      if (
        /^\.(?:env|git|vercel)|^node_modules$|^studio$|\.(?:gsbak|key|sqlite\w*|db|bak|log)$/i.test(
          name,
        )
      )
        throw Error("Unexpected private path in package");
      const stat = lstatSync(file);
      if (stat.isSymbolicLink()) throw Error("Linked file blocked");
      if (stat.isDirectory()) visit(file, key + "/");
      else {
        if (!stat.isFile()) throw Error("Unexpected file type");
        const b = readFileSync(file);
        try {
          inspectText(b.toString("utf8"), blocked);
        } catch {
          throw Error("Private content in " + key);
        }
        inventory[key] = { hash: hash(b), bytes: b.length };
      }
    }
  }
  if (!build) visit(dir, "");
  else
    for (const sub of [
      "public",
      ".next/static",
      ".next/server/app",
      ".next/server/chunks",
    ])
      visit(child(dir, sub), sub + "/");
  return inventory;
}
export function copyExact(from: string, to: string, idx: Index) {
  if (existsSync(to)) throw Error("Use a fresh destination");
  mkdirSync(to, { recursive: true });
  for (const [f, v] of Object.entries(idx)) {
    const dest = child(to, f);
    mkdirSync(dirname(dest), { recursive: true });
    const b = readFileSync(child(from, f));
    if (hash(b) !== v.hash) throw Error("Changed source. Prepare again.");
    writeFileSync(dest, b, { flag: "wx" });
  }
}
export function source(
  db: Store,
  dir: string,
  id: string,
  dest: Target,
  snap: ReturnType<typeof snapshot>,
) {
  const tracked = [
    ...allowed,
    "studio/publish/allow.json",
    "studio/publish/public",
  ];
  const git = (...args: string[]) =>
    execFileSync("git", args, { encoding: "utf8", windowsHide: true }).trim();
  if (git("--literal-pathspecs", "status", "--porcelain", "--", ...tracked))
    throw Error("Commit reviewed public code before preparing a release.");
  const commit = git("rev-parse", "HEAD");
  mkdirSync(dir, { recursive: true });
  for (const f of allowed) {
    if (
      !/^(?:src\/|scripts\/validate-night\.ts$|(?:tsconfig\.json|postcss\.config\.mjs|next\.config\.ts)$)/.test(
        f,
      ) ||
      f.includes("..")
    )
      throw Error("Invalid public module");
    const out = child(dir, f);
    mkdirSync(dirname(out), { recursive: true });
    copyFileSync(child(root, f), out);
  }
  for (const f of ["package.json", "package-lock.json"])
    copyFileSync(child(root, "studio", "publish", "public", f), child(dir, f));
  const inventory = emit(db, dir, snap.data);
  write(child(dir, "content", "withdrawn.json"), []);
  writeFileSync(child(dir, "public", "release-id.txt"), id, { flag: "wx" });
  // Embed only public constants. No .env, project link or runtime Studio access.
  const mode = dest.environment;
  const url =
    mode === "local" ? "https://www.gshankar.me" : "https://" + dest.host;
  write(child(dir, "src/snapshot/profile.json"), {
    ...(snap.data.records.profile as object),
    url,
  });
  const config = child(dir, "next.config.ts");
  const flags = {
    NEXT_PUBLIC_SITE_URL: url,
    PRIVATE_REVIEW: mode === "review" ? "1" : "0",
    PUBLIC_BETA: mode === "beta" ? "1" : "0",
  };
  const cfg = readFileSync(config, "utf8").replace(
    "devIndicators: false,",
    "devIndicators: false,\n  env: " + JSON.stringify(flags) + ",",
  );
  if (!cfg.includes(JSON.stringify(flags)))
    throw Error("Missing release configuration");
  writeFileSync(config, cfg);
  const upload = index(dir, privateMarkers(db.all()));
  const expected = new Set([
    ...allowed,
    "package.json",
    "package-lock.json",
    "content/withdrawn.json",
    "public/release-id.txt",
    ...Object.keys(inventory),
  ]);
  if (
    expected.size !== Object.keys(upload).length ||
    Object.keys(upload).some((f) => !expected.has(f))
  )
    throw Error("Unexpected upload contents");
  const size = Object.values(upload).reduce((s, x) => s + x.bytes, 0);
  if (
    size >= 100000000 ||
    Object.values(upload).some((x) => x.bytes > 25 * 1024 * 1024)
  )
    throw Error("Package exceeds free size guard");
  return { commit, upload, size, flags };
}
export type Manifest = {
  schema: 2;
  version: number;
  id: string;
  created: string;
  commit: string;
  revision: string;
  rows: Entry[];
  routes: string[];
  assets: string[];
  unused: string[];
  edges: ReturnType<typeof graph>["edges"];
  withdrawals: unknown[];
  upload: Index;
  size: number;
  build: Index;
  flags: Record<string, string>;
  target: Target;
  checks: number;
  warnings: string[];
  changes: Changes;
  featured: string[];
  digest: string;
};
export function seal(m: Manifest) {
  const { digest: _, ...payload } = m;
  void _;
  return hash(JSON.stringify(payload));
}
export function location(db: Store, id: string) {
  return child(db.dir, "releases", z.uuid().parse(id));
}
export function getManifest(db: Store, id: string) {
  const r = db.db
    .prepare("SELECT manifest FROM releases WHERE id=? AND status='validated'")
    .get(z.uuid().parse(id));
  if (!r) throw Error("Release is unavailable");
  const m = JSON.parse(String(r.manifest)) as Manifest;
  if (m.schema !== 2 || m.id !== id || seal(m) !== m.digest)
    throw Error("Unknown or invalid release manifest");
  return m;
}
export function validate(db: Store, id: string, restore = false) {
  const m = getManifest(db, id),
    folder = location(db, id);
  if (
    JSON.stringify(json(child(folder, "manifest.json"))) !== JSON.stringify(m)
  )
    throw Error("Manifest changed");
  const markers = privateMarkers(db.all());
  for (const [sub, idx] of [
    ["upload", m.upload],
    ["site", m.build],
  ] as const) {
    const scan = index(child(folder, sub), markers, sub === "site");
    if (hash(JSON.stringify(scan)) !== hash(JSON.stringify(idx)))
      throw Error("Package integrity failed. Rebuild from approved content.");
  }
  const current = snapshot(db);
  if (!restore && current.revision !== m.revision)
    throw Error("Stale release. Approved records changed.");
  if (restore) {
    const byKey = new Map(current.data.docs.map((x) => [x.key, x]));
    for (const row of m.rows) {
      const doc = byKey.get(row.key);
      if (!doc || (doc.rev !== row.rev && row.key !== "home:home"))
        throw Error(
          "Restoration denied. Rebuild with current privacy decisions.",
        );
      if (doc.rev !== row.rev) {
        const old = db.history(row.key).find((x) => x.rev === row.rev);
        if (
          !old ||
          JSON.stringify({ ...old.data, featured: [] }) !==
            JSON.stringify({ ...doc.data, featured: [] }) ||
          String([...(doc.data.featured as string[])].sort()) !==
            String([...m.featured].sort())
        )
          throw Error("Recheck every previous home field before restoration");
      }
    }
  }
  return m;
}
