import { randomUUID } from "node:crypto";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  statSync,
  existsSync,
  writeFileSync,
  appendFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { spawn } from "node:child_process";
import { compose, emit } from "./project";
import { health } from "./quality";
import { type Doc, now } from "./model";
import type { Store } from "./db";
import { files, child, hash, root, write } from "./paths";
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
      affected: db.db
        .prepare("SELECT source,reason FROM dependencies WHERE target=?")
        .all(d.key),
    }));
  const pending = docs
    .filter(
      (d) =>
        d.approved !== d.rev && !["withdrawn", "archived"].includes(d.state),
    )
    .map((d) => d.key);
  return { changes, pending, redirects: [], ...health(publicDocs) };
}
function source(dir: string) {
  const copy = (p: string) => {
    const dest = child(dir, p);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(child(root, p), dest);
  };
  for (const file of files("src"))
    if (
      !file.startsWith("data/") &&
      file !== "lib/projects.ts" &&
      !file.startsWith("snapshot/") &&
      !["data/answers.json", "content/published.json"].includes(file)
    )
      copy("src/" + file);
  for (const file of [
    "package.json",
    "package-lock.json",
    "postcss.config.mjs",
    "next.config.ts",
    "tsconfig.json",
    "content/withdrawn.json",
    "scripts/validate-night.ts",
    "scripts/check-output.mjs",
  ])
    copy(file);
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
  await exec(dir, ["scripts/check-output.mjs"], log);
  const n = scan(dir, blocked);
  appendFileSync(log, "\nPrivate exclusions · " + n + " files scanned\n");
  return n;
}
export async function prepare(db: Store) {
  const candidate = compose(db),
    report = diff(db),
    id = randomUUID(),
    created = now();
  const staging = child(db.dir, "releases", id),
    dir = join(staging, "site");
  mkdirSync(dir, { recursive: true });
  source(dir);
  const inventory = emit(db, dir, candidate);
  const size = Object.keys(inventory).reduce(
    (sum, k) => sum + statSync(child(dir, k)).size,
    0,
  );
  const manifest = {
    schema: 1,
    id,
    created,
    inventory,
    size,
    records: candidate.docs.map((d) => [d.key, d.rev]),
    ...report,
    checks: 0,
  };
  const insert = db.db.prepare("INSERT INTO releases VALUES(?,?,?,?)");
  insert.run(id, created, "building", JSON.stringify(manifest));
  try {
    manifest.checks = await build(
      dir,
      markers(db.all()),
      join(staging, "build.log"),
    );
    if (
      JSON.stringify(db.all("approved").map((d) => [d.key, d.rev])) !==
      JSON.stringify(manifest.records)
    )
      throw Error("Approvals changed. Prepare again.");
    for (const [file, id] of Object.entries(inventory))
      if (hash(readFileSync(child(dir, file))) !== id)
        throw Error("Content changed during build");
    write(join(staging, "manifest.json"), manifest);
    db.tx(() => {
      db.db
        .prepare("UPDATE releases SET status='validated',manifest=? WHERE id=?")
        .run(JSON.stringify(manifest), id);
      db.db.exec("UPDATE documents SET prepared=NULL");
      for (const d of candidate.docs) {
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
