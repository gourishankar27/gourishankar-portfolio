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
import { homedir } from "node:os";
export const root = process.cwd();
// This worktree is reserved for local review. No fallback to the owner's profile.
if (root.toLowerCase().endsWith("gourishankar-portfolio-phase-6")) {
  process.env.STUDIO_OFFLINE = "1";
  process.env.STUDIO_PORT ??= "3600";
  process.env.PREVIEW_PORT ??= "3601";
  process.env.CANDIDATE_PORT ??= "3602";
  process.env.STUDIO_HOME ??= root + "-qa/private";
  process.env.STUDIO_DRAFTS ??= root + "-qa/empty";
}
export const localPort = Number(process.env.CANDIDATE_PORT || 3402);
export const dataDir = resolve(
  process.env.STUDIO_HOME ||
    join(process.env.LOCALAPPDATA || homedir(), "GShankarStudioPhase4"),
);
function protectOriginal(dir: string) {
  if (process.env.STUDIO_OFFLINE === "1") {
    const owner = resolve(
      process.env.LOCALAPPDATA || homedir(),
      "GShankarStudioPhase4",
    );
    const diff = relative(
      owner,
      existsSync(dir) ? realpathSync(dir) : resolve(dir),
    );
    if (!diff || (!isAbsolute(diff) && !diff.startsWith("..")))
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
