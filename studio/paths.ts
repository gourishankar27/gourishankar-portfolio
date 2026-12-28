import { join, resolve, relative, isAbsolute, dirname } from "node:path";
import {
  existsSync,
  realpathSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  statSync,
  readdirSync,
  lstatSync,
} from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
export const root = process.cwd();
const appData = process.env.LOCALAPPDATA || homedir();
const owner = resolve(appData, "GShankarStudioPhase4");
const review = resolve(appData, "GShankarPortfolio/Review7");
export const ownerProfile = process.env.STUDIO_PROFILE === "owner";
export function productionAllowed() {
  if (!ownerProfile || process.env.STUDIO_OFFLINE !== "0") return false;
  const git = (...args: string[]) =>
    execFileSync("git", args, {
      cwd: root,
      windowsHide: true,
      encoding: "utf8",
    }).trim();
  try {
    return (
      git("symbolic-ref", "HEAD") === "refs/heads/master" &&
      git("rev-parse", "HEAD") ===
        git("rev-parse", "refs/remotes/origin/master") &&
      resolve(git("rev-parse", "--show-toplevel")) === root &&
      git("remote", "get-url", "origin") ===
        "https://github.com/gourishankar27/gourishankar-portfolio.git" &&
      git("remote", "get-url", "--push", "origin") ===
        git("remote", "get-url", "origin") &&
      !git("status", "--porcelain")
    );
  } catch {
    return false;
  }
}
export const dataDir = resolve(
  process.env.STUDIO_HOME || (ownerProfile ? owner : join(review, "studio")),
);
if (ownerProfile) {
  if (
    !productionAllowed() ||
    dataDir !== owner ||
    !existsSync(join(owner, "studio.sqlite"))
  )
    throw Error(
      "Owner Studio requires the clean production master and existing owner profile.",
    );
} else process.env.STUDIO_OFFLINE = "1";
const ports = ["STUDIO_PORT", "PREVIEW_PORT", "CANDIDATE_PORT"].map(
  (key, i) => {
    const value = Number(process.env[key] ?? (ownerProfile ? 3400 : 3700) + i);
    if (
      !Number.isInteger(value) ||
      value < 1024 ||
      value > 65535 ||
      (ownerProfile
        ? value !== 3400 + i
        : [3400, 3401, 3402, 3600, 3601, 3602].includes(value))
    )
      throw Error("Invalid or reserved Studio port");
    process.env[key] = String(value);
    return value;
  },
);
if (new Set(ports).size !== 3) throw Error("Choose separate Studio ports");
export const localPort = ports[2];
process.env.STUDIO_DRAFTS ??= join(review, "empty");
function protectOriginal(dir: string) {
  let ancestor = resolve(dir);
  while (!existsSync(ancestor) && dirname(ancestor) !== ancestor)
    ancestor = dirname(ancestor);
  if (realpathSync.native(ancestor).toLowerCase() !== ancestor.toLowerCase())
    throw Error("Linked storage path rejected");
  if (process.env.STUDIO_OFFLINE === "1") {
    const owner = resolve(
      process.env.LOCALAPPDATA || homedir(),
      "GShankarStudioPhase4",
    );
    const diff = relative(
      owner,
      existsSync(dir) ? realpathSync(dir) : resolve(dir),
    );
    if (
      !diff ||
      (!isAbsolute(diff) &&
        (!diff.startsWith("..") || /^\.\.(?:[\\/]\.\.)*$/.test(diff)))
    )
      throw Error("Owner profile excluded from local rehearsal");
  }
  const original = resolve(
    process.env.LOCALAPPDATA || homedir(),
    "GShankarStudio",
  );
  const path = existsSync(dir) ? realpathSync(dir) : resolve(dir);
  const rel = relative(original, path);
  if (!rel || (!isAbsolute(rel) && !rel.startsWith("..")))
    throw Error("Phase 3 storage is read-only. Use an isolated Phase 4 copy.");
}
protectOriginal(dataDir);
protectOriginal(process.env.STUDIO_DRAFTS);

export const hash = (v: Buffer | string) =>
  createHash("sha256").update(v).digest("hex");
export function child(dir: string, ...pieces: string[]) {
  const path = resolve(dir, ...pieces),
    rel = relative(dir, path);
  if (!rel || isAbsolute(rel) || rel.startsWith("..") || rel.includes(":"))
    throw Error("Outside storage boundary");
  let p = path;
  while (p !== resolve(dir)) {
    if (existsSync(p) && lstatSync(p).isSymbolicLink())
      throw Error("Linked path rejected");
    p = dirname(p);
  }
  return path;
}
export function home(dir: string) {
  protectOriginal(dir);
  mkdirSync(dir, { recursive: true });
  const rel = relative(realpathSync(root), realpathSync(dir));
  if (!isAbsolute(rel) && !rel.startsWith(".."))
    throw Error("Choose a private directory outside this checkout");
  mkdirSync(child(dir, "objects"), { recursive: true });
  return dir;
}
export function store(dir: string, b: Buffer) {
  const id = hash(b),
    path = child(dir, "objects", id);
  if (!existsSync(path)) writeFileSync(path, b, { flag: "wx" });
  if (hash(readFileSync(path)) !== id) throw Error("File integrity error");
  return id;
}
export function blob(dir: string, id: unknown) {
  if (typeof id !== "string" || !/^[a-f\d]{64}$/.test(id))
    throw Error("Unknown object");
  const b = readFileSync(child(dir, "objects", id));
  if (hash(b) !== id) throw Error("Object integrity error");
  return b;
}
export function files(dir: string) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((p) => statSync(child(dir, p)).isFile())
    .map((p) => p.replaceAll("\\", "/"))
    .sort();
}
export function json(file: string) {
  return JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
}
export function write(file: string, data: unknown) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
}
