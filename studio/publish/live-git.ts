import { execFile } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import {
  readFileSync,
  existsSync,
  rmSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  unlinkSync,
} from "node:fs";
import { isDeepStrictEqual, promisify } from "node:util";
import { reviewKey } from "../impact";
import { health } from "../quality";
import type { Store } from "../db";
import { child, hash, root, productionAllowed, blob } from "../paths";
import { location, snapshot, type Manifest } from "./package";
import { processEnv } from "./runtime";

export const site = "https://www.gshankar.me";
export const repo = "gourishankar27/gourishankar-portfolio";
export const remote = "https://github.com/" + repo + ".git";
export const ref = "refs/heads/master";
export const originalMaster = "3b07ac65954c48846602a14d23a5a28f98205ace";
const studioBranch = "refs/heads/feature/g-shankar-2.0-phase-5";
export const channel = "github/production/" + repo + "/master";
export const productionDir = root;
export type Workspace = { checkout: string; origin: string };
export const production: Workspace = {
  checkout: productionDir,
  origin: remote,
};
const sha = /^[0-9a-f]{40}$/;
const marker = "public/release-id.txt";
const invoke = promisify(execFile);
const missing =
  "Git operation failed. Check the production checkout and Windows GitHub sign-in.";
const gitFlags = [
  "-c",
  "credential.https://github.com.helper=",
  "-c",
  "credential.https://github.com.helper=manager",
  "-c",
  "credential.username=gourishankar27",
  "-c",
  "http.followRedirects=false",
  "-c",
  "push.followTags=false",
];
export async function git(cwd: string, ...args: string[]) {
  try {
    const { stdout } = await invoke("git", [...gitFlags, ...args], {
      cwd,
      env: {
        ...processEnv(),
        GIT_TERMINAL_PROMPT: "0",
        GIT_LITERAL_PATHSPECS: "1",
      },
      windowsHide: true,
      timeout: 120000,
      maxBuffer: 4 * 1024 * 1024,
      encoding: "utf8",
    });
    return stdout.replace(/[\r\n]+$/, "");
  } catch {
    throw Error(missing);
  }
}
const lines = (s: string) => s.split("\0").filter(Boolean);
function commitId(s: string) {
  if (!sha.test(s)) throw Error("Unknown Git commit.");
  return s;
}
export async function head(w: Workspace) {
  const local = (...args: string[]) => git(w.checkout, ...args);
  if (
    (await local("symbolic-ref", "HEAD")) !== ref ||
    (await local("remote", "get-url", "--all", "origin")) !== w.origin ||
    (await local("remote", "get-url", "--push", "--all", "origin")) !== w.origin
  )
    throw Error(
      "Select the original production checkout on master with its expected GitHub origin.",
    );
  if (await local("status", "--porcelain", "--untracked-files=all"))
    throw Error(
      "Production checkout contains local edits. Preserve and review them before publishing.",
    );
  return commitId(await local("rev-parse", "HEAD"));
}
export async function upstream(w: Workspace) {
  const listing = await git(
    w.checkout,
    "ls-remote",
    "--exit-code",
    w.origin,
    ref,
  );
  const [id, name] = listing.split("\t");
  if (name !== ref) throw Error("Unexpected remote branch.");
  return commitId(id);
}
function asset(path: string) {
  return (
    /^public\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_][a-zA-Z0-9_.-]*\.(?:png|jpe?g|webp|svg|avif|gif|mp4|webm|pdf|woff2?|ttf|txt)$/i.test(
      path,
    ) && path !== marker
  );
}
function record(path: string) {
  return (
    /^src\/snapshot\/[A-Za-z0-9_-]+\.json$/.test(path) ||
    path === "src/data/answers.json" ||
    path === "src/content/published.json"
  );
}
export type Change = {
  path: string;
  action: "Add" | "Replace" | "Remove";
  fields: string[];
  preview?: { field: string; before: string; after: string }[];
};

// Bounded text excerpts are shown only to the authenticated owner. The server
// reconstructs the entire change from its own data on confirmation.
function examples(
  before: Record<string, unknown>,
  value: unknown,
  fields: string[],
) {
  const excerpt = (v: unknown) =>
    String(v).slice(0, 170) + (String(v).length > 170 ? "…" : "");
  const next = value as Record<string, unknown>;
  return fields
    .filter((k) =>
      [before[k], next[k]].every((v) =>
        ["string", "boolean", "number"].includes(typeof v),
      ),
    )
    .slice(0, 3)
    .map((field) => ({
      field,
      before: excerpt(before[field]),
      after: excerpt(next[field]),
    }));
}
export type LivePlan = {
  base: string;
  revision: string;
  fingerprint: string;
  changes: Change[];
  approved: number;
  excluded: number;
  warnings: string[];
};
// Fresh Windows clones may rematerialize checked-in SVGs with CRLF.
export function samePublicFile(
  db: Store,
  path: string,
  bytes: Buffer,
  digest: string,
) {
  if (hash(bytes) === digest) return true;
  if (!/\.(svg|txt)$/.test(path)) return false;
  const normalize = (b: Buffer) =>
    b.toString("latin1").replaceAll("\r\n", "\n");
  return normalize(bytes) === normalize(blob(db.dir, digest));
}
export async function review(db: Store, w: Workspace): Promise<LivePlan> {
  const base = await head(w);
  const current = snapshot(db);
  const { records, assets } = current.data;
  if ((records.profile as { url?: unknown }).url !== site)
    throw Error(
      "Restore the approved site origin in Profile before publishing.",
    );
  const changes: Change[] = [];
  const tracked = lines(
    await git(
      w.checkout,
      "ls-files",
      "-z",
      "public",
      "src/snapshot",
      "src/data/answers.json",
      "src/content/published.json",
    ),
  );
  const present = new Set(tracked);
  const desired = new Set<string>();
  function add(path: string) {
    if (desired.has(path.toLowerCase()))
      throw Error("Conflicting public paths.");
    desired.add(path.toLowerCase());
  }
  for (const [key, value] of Object.entries(records)) {
    const path =
      key === "published"
        ? "src/content/published.json"
        : key === "answers"
          ? "src/data/answers.json"
          : "src/snapshot/" + key + ".json";
    if (!record(path) || !present.has(path))
      throw Error("Unknown public data file.");
    add(path);
    const before = JSON.parse(readFileSync(child(w.checkout, path), "utf8"));
    if (isDeepStrictEqual(before, value)) continue;
    const fields = Array.isArray(value)
      ? []
      : Object.keys({ ...before, ...(value as object) }).filter(
          (k) =>
            !isDeepStrictEqual(
              before[k],
              (value as Record<string, unknown>)[k],
            ),
        );
    const preview = examples(before, value, fields);
    if (Array.isArray(value) && Array.isArray(before)) {
      const names = new Set<string>();
      for (let i = 0; i < Math.max(before.length, value.length); i++) {
        if (isDeepStrictEqual(before[i], value[i])) continue;
        const row = value[i] ?? before[i];
        names.add(
          String(row?.title || row?.id || row?.slug || "Item " + (i + 1)).slice(
            0,
            80,
          ),
        );
      }
      fields.push(...names);
    }
    changes.push({
      path,
      action: "Replace",
      fields,
      ...(preview.length ? { preview } : {}),
    });
  }
  for (const [url, digest] of assets) {
    const path = "public" + url;
    if (!asset(path)) throw Error("Unsupported public asset path.");
    add(path);
    if (
      !present.has(path) ||
      !samePublicFile(db, path, readFileSync(child(w.checkout, path)), digest)
    )
      changes.push({
        path,
        action: present.has(path) ? "Replace" : "Add",
        fields: [],
      });
  }
  for (const path of tracked) {
    if (path === marker || desired.has(path.toLowerCase())) continue;
    if (!asset(path))
      throw Error("Unexpected path in the current public release.");
    changes.push({ path, action: "Remove", fields: [] });
  }
  const revision = current.revision;
  const fingerprint = hash(
    JSON.stringify([
      base,
      revision,
      changes,
      current.withdrawals,
      reviewKey(db),
    ]),
  );
  const docs = db.all();
  return {
    base,
    revision,
    fingerprint,
    changes,
    approved: current.rows.length,
    excluded: docs.filter(
      (d) =>
        d.approved !== d.rev &&
        d.state !== "withdrawn" &&
        d.state !== "archived",
    ).length,
    warnings: health(current.data.docs).warnings,
  };
}

// One bootstrap merge can join the pre-Studio master to the reviewed local
// Phase 5 branch. Check both parents in order and the complete Git tree.
// Using the independent local ref avoids trusting master or an origin ref
// just because it was fetched. Later publications require their exact receipt.
export async function matchesStudioMerge(
  cwd: string,
  base: string,
  previous: string,
) {
  const feature = await git(cwd, "show", "-s", "--format=%H %T", studioBranch);
  const merge = await git(cwd, "show", "-s", "--format=%P %T", commitId(base));
  return merge === commitId(previous) + " " + feature;
}
export async function checkBase(w: Workspace, base: string, expected: string) {
  if ((await head(w)) !== base || (await upstream(w)) !== base)
    throw Error(
      "GitHub or local master moved. Check the latest changes and review again.",
    );
  if (
    base !== expected &&
    !(
      w.origin === remote &&
      expected === originalMaster &&
      (await matchesStudioMerge(root, base, originalMaster))
    )
  )
    throw Error(
      "Production has changed outside Studio. Reconcile its content before publishing.",
    );
  if (w.origin === remote) {
    if (
      !productionAllowed() ||
      w.checkout !== productionDir ||
      (await git(root, "status", "--porcelain"))
    )
      throw Error("Review uncommitted Studio changes before publishing.");
    const delta = lines(
      await git(
        root,
        "diff",
        "--no-renames",
        "--name-only",
        "-z",
        "HEAD",
        base,
      ),
    );
    if (
      delta.some(
        (p) =>
          !(
            p === "Start G Shankar Studio.cmd" ||
            p.startsWith("studio/") ||
            p.startsWith("tests/") ||
            p.startsWith("docs/") ||
            record(p) ||
            asset(p) ||
            p === marker
          ),
      )
    )
      throw Error(
        "Public application code differs from the production version.",
      );
  }
}
export async function npmCheck(
  dir: string,
  step: "ci" | "test" | "lint" | "typecheck" | "build",
) {
  const npm = join(
    dirname(process.execPath),
    "node_modules/npm/bin/npm-cli.js",
  );
  try {
    await invoke(
      process.execPath,
      [
        npm,
        ...(step === "ci"
          ? ["ci", "--offline", "--ignore-scripts", "--no-audit", "--no-fund"]
          : ["run", step]),
      ],
      {
        cwd: dir,
        env: {
          ...processEnv(),
          NODE_ENV: step === "build" ? "production" : "development",
          STUDIO_HOME: join(dir, ".disabled-studio"),
        },
        windowsHide: true,
        timeout: 300000,
        maxBuffer: 8000000,
      },
    );
  } catch {
    throw Error(
      "Production check failed at " +
        step +
        ". No upload was attempted. Check the local installation, content and npm cache.",
    );
  }
}
export async function stage(
  db: Store,
  w: Workspace,
  m: Manifest,
  plan: LivePlan,
  work: (dir: string, sha: string) => Promise<void>,
) {
  if (
    m.revision !== plan.revision ||
    !plan.changes.length ||
    m.target.environment !== "local" ||
    m.target.provider !== "simulation"
  )
    throw Error("Release does not match this production review.");
  const dir = mkdtempSync(child(db.dir, "git-release-"));
  const local = (...args: string[]) => git(dir, ...args);
  try {
    await git(
      w.checkout,
      "clone",
      "--config",
      "core.autocrlf=false",
      "--local",
      "--no-hardlinks",
      "--single-branch",
      "--branch",
      "master",
      "--",
      w.checkout,
      dir,
    );
    if ((await local("rev-parse", "HEAD")) !== plan.base)
      throw Error("Production changed before staging.");
    const expected = new Set<string>();
    const upload = child(location(db, m.id), "upload");
    for (const { path, action } of [
      ...plan.changes,
      { path: marker, action: "Replace" },
    ]) {
      if (!asset(path) && !record(path) && path !== marker)
        throw Error("File is outside the public content allowlist.");
      const dest = child(dir, path);
      if (action === "Remove") {
        if (!asset(path) || m.upload[path]) throw Error("Unexpected removal.");
        unlinkSync(dest);
      } else {
        if (asset(path) && !m.assets.includes(path.slice(6)))
          throw Error("Unapproved asset.");
        const b = readFileSync(child(upload, path));
        if (
          hash(b) !== m.upload[path]?.hash ||
          (path === marker && b.toString() !== m.id)
        )
          throw Error("Approved file changed.");
        mkdirSync(dirname(dest), { recursive: true });
        writeFileSync(dest, b);
      }
      expected.add(path);
    }
    await local("add", "--", ...expected);
    const staged = lines(
      await local("diff", "--cached", "--name-only", "--no-renames", "-z"),
    );
    if (staged.length !== expected.size || staged.some((p) => !expected.has(p)))
      throw Error("Staged content does not match the reviewed file list.");
    await local("diff", "--cached", "--check");
    for (const path of staged) {
      if (!m.upload[path]) continue;
      const indexId = await local("rev-parse", ":" + path);
      if (indexId !== (await local("hash-object", "--no-filters", path)))
        throw Error("Git filters changed the approved bytes.");
    }
    const tree = commitId(await local("write-tree"));
    const id = commitId(
      await local(
        "commit-tree",
        tree,
        "-p",
        plan.base,
        "-m",
        "Publish approved portfolio release " + m.id,
      ),
    );
    await work(dir, id);
  } finally {
    // Only our own disposable clone, never the editor or production checkout.
    if (dirname(dir) === db.dir && existsSync(dir))
      rmSync(dir, { recursive: true, force: true, maxRetries: 4 });
  }
}
export async function push(dir: string, w: Workspace, id: string) {
  if (w.origin === remote) {
    if (!productionAllowed() || w.checkout !== root)
      throw Error("Production disabled");
    const parent = await git(dir, "rev-parse", commitId(id) + "^");
    await checkBase(w, parent, parent);
  } else if (
    !/^(?:[a-z]:[\\/]|\/)/i.test(w.origin) ||
    !existsSync(resolve(w.origin, "HEAD"))
  )
    throw Error("Disposable local Git target required");
  await git(dir, "remote", "add", "publication", w.origin);
  if (
    (await git(dir, "remote", "get-url", "--push", "--all", "publication")) !==
    w.origin
  )
    throw Error("Unexpected GitHub URL rewrite.");
  await git(
    dir,
    "push",
    "--porcelain",
    "publication",
    commitId(id) + ":" + ref,
  );
}
export async function sync(w: Workspace, base: string, id: string) {
  const local = (...args: string[]) => git(w.checkout, ...args);
  if ((await upstream(w)) !== id)
    throw Error(
      "GitHub does not show this release at the head of master. Recheck before another attempt.",
    );
  const current = await head(w);
  if (current === id) return;
  if (current !== base)
    throw Error("Local master changed. Review the checkout before retrying.");
  await local(
    "fetch",
    "--no-tags",
    w.origin,
    ref + ":refs/remotes/origin/master",
  );
  if (
    (await local("rev-parse", "refs/remotes/origin/master")) !== id ||
    (await local("rev-parse", id + "^")) !== base ||
    (await head(w)) !== base
  )
    throw Error("Unexpected branch movement. No local update applied.");
  await local("merge", "--ff-only", commitId(id));
}
