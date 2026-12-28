import {
  type Manifest,
  type Target,
  simulation,
  snapshot,
  entries,
  source,
  privateMarkers,
  location,
  seal,
  index,
  copyExact,
  changes,
} from "./publish/package";
import { randomUUID } from "node:crypto";
import {
  readFileSync,
  statSync,
  existsSync,
  writeFileSync,
  appendFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { spawn } from "node:child_process";

import { staleClaims } from "./claims";
import { graph } from "./graph";
import { health } from "./quality";
import { type Doc, now } from "./model";
import type { Store } from "./db";
import { files, child, write } from "./paths";
export function diff(db: Store) {
  const docs = db.all(),
    publicDocs = db.all("approved");
  const changes = docs
    .filter((d) => d.approved !== d.live)
    .map((d) => ({
      key: d.key,
      from: d.live,
      to: d.approved,
      action: d.approved ? (d.live ? "Updated" : "Added") : "Removed",
      affected: graph(publicDocs)
        .edges.filter((e) => e.target === d.key)
        .map(({ source, reason }) => ({ source, reason })),
    }));
  const pending = docs
    .filter(
      (d) =>
        d.approved !== d.rev && !["withdrawn", "archived"].includes(d.state),
    )
    .map(() => "Excluded");
  const report = health(publicDocs);
  report.errors.push(...staleClaims(db.all("live"), publicDocs));
  return { changes, pending, redirects: [], ...report };
}
function exec(dir: string, args: string[], log: string) {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([k]) =>
      /^(PATH|SYSTEMROOT|APPDATA|LOCALAPPDATA|USERPROFILE|TEMP|TMP|HOMEDRIVE|HOMEPATH|COMSPEC|PATHEXT|ProgramFiles|NUMBER_OF_PROCESSORS|PROCESSOR_ARCHITECTURE|WINDIR)$/i.test(
        k,
      ),
    ),
  );
  return new Promise<void>((done, reject) => {
    const proc = spawn(process.execPath, args, {
      cwd: dir,
      windowsHide: true,
      timeout: 300000,
      env: {
        ...env,
        NEXT_TELEMETRY_DISABLED: "1",
        NODE_ENV: args.includes("ci") ? "development" : "production",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    proc.stdout.on("data", (b) => appendFileSync(log, b));
    proc.stderr.on("data", (b) => appendFileSync(log, b));
    proc.on("error", reject);
    proc.on("close", (code) =>
      code === 0
        ? done()
        : reject(
            Error("Build step failed, see private build.log · " + args[0]),
          ),
    );
  });
}
export function markers(docs: Doc[]) {
  return [
    "GS_PRIVATE_CANARY",
    "owner.key",
    "/api/action",
    "Unlock your workspace",
    "GShankarStudio",
    "studio.sqlite",
    "/api/preview",
    "gs_session=",
    ...docs
      .filter((d) => d.kind === "article" && !d.approved)
      .flatMap((d) => [d.id, String(d.data.title)])
      .filter((s) => s.length > 10),
  ];
}
export function scan(dir: string, blocked: string[]) {
  let count = 0;
  for (const folder of [
    "public",
    ".next/static",
    ".next/server/app",
    ".next/server/chunks",
    "src/snapshot",
    "src/content/published.json",
    "src/data/answers.json",
  ]) {
    const path = child(dir, folder);
    if (!existsSync(path)) continue;
    for (const f of statSync(path).isDirectory()
      ? files(path).map((x) => child(path, x))
      : [path]) {
      const text = readFileSync(f).toString("utf8");
      count++;
      if (
        blocked.some((x) => text.includes(x)) ||
        /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|ghp_[a-zA-Z0-9]{36}|sb_secret_[A-Za-z0-9_-]{20,}|[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s]+[\\/]+(?:AppData|Downloads|Documents)|\.env\.local\s*=/.test(
          text,
        ) ||
        /\.(sqlite|db|bak|env)$/i.test(f)
      )
        throw Error("Private output detected in " + f.slice(dir.length + 1));
    }
  }
  return count;
}
export async function build(dir: string, blocked: string[], log: string) {
  const npm = join(
    dirname(process.execPath),
    "node_modules/npm/bin/npm-cli.js",
  );
  writeFileSync(log, "Clean build · " + now() + "\n");
  await exec(
    dir,
    [npm, "ci", "--offline", "--no-fund", "--no-audit", "--ignore-scripts"],
    log,
  );
  await exec(dir, ["--import", "tsx", "scripts/validate-night.ts"], log);
  await exec(dir, ["node_modules/next/dist/bin/next", "build"], log);

  const n = scan(dir, blocked);
  appendFileSync(log, "\nPrivate exclusions · " + n + " files scanned\n");
  return n;
}

export async function prepare(
  db: Store,
  target: Target = simulation("local"),
  progress: (text: string) => void = () => {},
) {
  const snap = snapshot(db),
    id = randomUUID(),
    created = now();
  const folder = location(db, id),
    uploadDir = join(folder, "upload"),
    site = join(folder, "site");
  const version = Number(
    db.db
      .prepare(
        "SELECT COALESCE(MAX(json_extract(manifest,'$.version')),0)+1 AS n FROM releases",
      )
      .get()?.n,
  );
  const base = { schema: 2 as const, version, id, created, target };
  db.db
    .prepare("INSERT INTO releases VALUES(?,?,?,?)")
    .run(id, created, "building", JSON.stringify(base));
  try {
    progress("Checking the approved files");
    const packet = source(db, uploadDir, id, target, snap);
    copyExact(uploadDir, site, packet.upload);
    progress("Building Next.js in a separate folder");
    const blocked = privateMarkers(db.all());
    const checks = await build(site, blocked, join(folder, "build.log"));
    progress("Scanning built files and verifying hashes");
    const built = index(site, blocked, true);
    if (snapshot(db).revision !== snap.revision)
      throw Error("Approval changed during build");
    if (
      JSON.stringify(index(uploadDir, blocked)) !==
      JSON.stringify(packet.upload)
    )
      throw Error("Package changed during build");
    const manifest: Manifest = {
      ...base,
      ...packet,
      checks,
      build: built,
      rows: snap.rows,
      assets: [...snap.data.assets.keys()],
      routes: snap.routes,
      unused: snap.unused,
      featured: (snap.data.records.home as { featured: string[] }).featured,
      edges: snap.edges,
      revision: snap.revision,
      withdrawals: snap.withdrawals,
      warnings: health(snap.data.docs).warnings,
      changes: changes(entries(db.all("live")), snap.rows),
      digest: "",
    };
    manifest.digest = seal(manifest);
    write(join(folder, "manifest.json"), manifest);
    db.tx(() => {
      db.db
        .prepare("UPDATE releases SET status='validated',manifest=? WHERE id=?")
        .run(JSON.stringify(manifest), id);
      db.db.exec("UPDATE documents SET prepared=NULL");
      for (const d of snap.data.docs) {
        db.db
          .prepare("INSERT INTO publications VALUES(?,?,?)")
          .run(id, d.key, d.rev);
        db.db
          .prepare("UPDATE documents SET prepared=? WHERE key=?")
          .run(d.rev, d.key);
      }
      db.log("Validated local candidate", id);
    });
    return manifest;
  } catch (e) {
    db.db.prepare("UPDATE releases SET status='failed' WHERE id=?").run(id);
    throw e;
  }
}
