import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { z } from "zod";
import type { Store } from "../db";
import { backup } from "../backup";
import { now } from "../model";
import { root } from "../paths";
import { prepare } from "../release";
import { getManifest, simulation, validate, type Manifest } from "./package";
import { type Reader, readURL, verifyOutput } from "./probes";
import { simulate } from "./provider";
import {
  channel,
  originalMaster,
  site,
  repo,
  remote,
  review,
  checkBase,
  production,
  stage,
  npmCheck,
  upstream,
  push,
  sync,
  type Workspace,
} from "./live-git";
import { productionAllowed } from "../paths";
import { safeError } from "./targets";

const project =
  /^https:\/\/vercel\.com\/gourishankar27s-projects\/gourishankar-portfolio\/[A-Za-z0-9_-]+$/;
export const receipt = z.object({
  base: z.string().regex(/^[a-f0-9]{40}$/),
  sha: z.string().regex(/^[a-f0-9]{40}$/),
  release: z.uuid(),
  url: z.string().regex(project).optional(),
});
export type Receipt = z.infer<typeof receipt>;
type State = { state: "pending" | "failure" | "success"; url?: string };
export function parseStatus(value: unknown, id: string): State {
  const data = z
    .object({
      sha: z.literal(id),
      statuses: z.array(
        z.object({
          context: z.string(),
          state: z.string(),
          target_url: z.string().nullable(),
        }),
      ),
    })
    .parse(value);
  const status = data.statuses.find((x) => x.context === "Vercel");
  if (!status) return { state: "pending" };
  if (!status.target_url || !project.test(status.target_url))
    throw Error("Vercel reported a different project. Check GitHub.");
  const state =
    status.state === "success"
      ? "success"
      : status.state === "pending"
        ? "pending"
        : "failure";
  return { state, url: status.target_url };
}
export async function githubStatus(sha: string) {
  if (!/^[a-f0-9]{40}$/.test(sha)) throw Error("Invalid deployment commit.");
  const res = await fetch(
    "https://api.github.com/repos/" + repo + "/commits/" + sha + "/status",
    {
      headers: {
        "User-Agent": "G-Shankar-Studio",
        Accept: "application/vnd.github+json",
      },
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    },
  ).catch(() => {
    throw Error("GitHub status is unavailable. Recheck when online.");
  });
  if (!res.ok)
    throw Error(
      "GitHub status unavailable (" +
        res.status +
        "). Wait, then recheck this commit.",
    );
  return parseStatus(await res.json(), sha);
}
export type LiveServices = {
  workspace: Workspace;
  baseline: string;
  read: Reader;
  status: (id: string) => Promise<State>;
  wait: () => Promise<void>;
  attempts: number;
};
export const live: LiveServices = {
  workspace: production,
  baseline: originalMaster,
  read: readURL(site),
  status: githubStatus,
  wait: () => delay(15000),
  attempts: 30,
};
type Progress = (state: string, text: string) => void;
function currentBase(db: Store, service: LiveServices) {
  // A failed build can still advance GitHub. Permit a reviewed fix on that exact parent.
  const accepted = receipt.safeParse(db.setting("production-accepted"));
  if (accepted.success) return accepted.data.sha;
  const prev = db.db
    .prepare(
      "SELECT deployment FROM jobs JOIN channels ON jobs.id=channels.job WHERE channels.target=? AND jobs.verified IS NOT NULL",
    )
    .get(channel);
  return String(prev?.deployment || service.baseline);
}
function profile(db: Store, s: LiveServices) {
  if (
    s.workspace.origin === remote &&
    (!productionAllowed() ||
      process.env.STUDIO_OFFLINE === "1" ||
      s !== live ||
      db.dir !==
        resolve(process.env.LOCALAPPDATA || "", "GShankarStudioPhase4"))
  )
    throw Error(
      "Production publishing needs the original Windows Studio profile.",
    );
}
export async function previewLive(db: Store, s: LiveServices) {
  profile(db, s);
  const plan = await review(db, s.workspace);
  await checkBase(s.workspace, plan.base, currentBase(db, s));
  return plan;
}
export async function verifyLive(
  db: Store,
  m: Manifest,
  r: Receipt,
  s: LiveServices,
  show: Progress,
) {
  for (let i = 0; i < s.attempts; i++) {
    if (i) await s.wait();
    show(
      "Verifying",
      "Waiting for Vercel on " +
        r.sha.slice(0, 8) +
        " · check " +
        (i + 1) +
        " of " +
        s.attempts,
    );
    const result = await s.status(r.sha);
    if (result.url) r.url = result.url;
    if (result.state === "failure")
      throw Error(
        "Vercel reported a failed deployment. Inspect the build before retrying.",
      );
    if (result.state !== "success" || !r.url) continue;
    const marker = await s.read("/release-id.txt?check=" + r.sha);
    if (marker.code !== 200 || marker.bytes.toString() !== m.id) continue;
    show(
      "Verifying",
      "Checking the live release ID, pages, featured order, downloads, redirects and private boundaries.",
    );
    const count = await verifyOutput(db, m, s.read, false);
    if ((await upstream(s.workspace)) !== r.sha)
      throw Error("Another commit replaced this release during verification.");
    return count;
  }
  throw Error(
    "Vercel or the live domain is still pending. Recheck this commit without pushing again.",
  );
}
function pendingReceipt(db: Store, key: string, r: Receipt) {
  db.tx(() => {
    db.put("production-" + key, r);
    db.db
      .prepare("UPDATE jobs SET release=?,deployment=?,url=? WHERE id=?")
      .run(r.release, r.sha, site, key);
  });
}
async function confirmLive(
  db: Store,
  key: string,
  r: Receipt,
  s: LiveServices,
  show: Progress,
) {
  const m = getManifest(db, r.release);
  show(
    "Reconciling",
    "Checking GitHub master and updating the clean production checkout.",
  );
  await sync(s.workspace, r.base, r.sha);
  db.put("production-accepted", r);
  let count: number;
  try {
    count = await verifyLive(db, m, r, s, show);
  } finally {
    db.put("production-" + key, r);
  }
  db.tx(() => {
    const at = now();
    db.db
      .prepare(
        "UPDATE jobs SET verified=?,updated=?,state='Live',detail=? WHERE id=?",
      )
      .run(
        at,
        at,
        "Verified " +
          count +
          " live checks on www.gshankar.me · " +
          r.sha.slice(0, 8),
        key,
      );
    db.db
      .prepare("INSERT OR REPLACE INTO channels VALUES(?,?)")
      .run(channel, key);
    db.db.exec("UPDATE documents SET live=NULL");
    db.db
      .prepare(
        "UPDATE documents SET live=(SELECT rev FROM publications p WHERE p.release=? AND p.key=documents.key)",
      )
      .run(m.id);
    db.log("Production verified", r.sha);
  });
}
export async function publishLive(
  db: Store,
  key: string,
  request: { fingerprint: string } | { previous: string },
  s: LiveServices,
  show: Progress,
  guard: () => void,
) {
  profile(db, s);
  if ("previous" in request) {
    const r = receipt.parse(db.setting("production-" + request.previous));
    pendingReceipt(db, key, r);
    return confirmLive(db, key, r, s, show);
  }
  show("Validating", "Comparing approved revisions with GitHub master.");
  const plan = await previewLive(db, s);
  if (!plan.changes.length) throw Error("No approved changes to publish.");
  if (plan.fingerprint !== request.fingerprint)
    throw Error("Approval or production changed. Review the release again.");
  guard();
  show("Validating", "Creating and verifying a private local backup.");
  backup(db);
  for (const step of ["typecheck", "lint", "test"] as const) {
    guard();
    show("Validating", "Checking Studio and portfolio code · " + step);
    await npmCheck(root, step);
  }
  guard();
  const m = await prepare(db, simulation("local"), (msg) => {
    guard();
    show("Preparing", msg);
  });
  db.db.prepare("UPDATE jobs SET release=? WHERE id=?").run(m.id, key);
  if (m.revision !== plan.revision)
    throw Error("Approved content changed. Review the new version.");
  guard();
  show(
    "Validating",
    "Checking the optimized local website and every approved asset.",
  );
  const api = simulate(db);
  const local = await api.upload(m, key);
  await api.verify(m, local);
  guard();
  await stage(db, s.workspace, m, plan, async (dir, sha) => {
    show(
      "Validating",
      "Building the exact GitHub version in an isolated checkout.",
    );
    await npmCheck(dir, "ci");
    await npmCheck(dir, "build");
    guard();
    if ((await previewLive(db, s)).fingerprint !== plan.fingerprint)
      throw Error("Content or GitHub changed. Review again.");
    guard();
    validate(db, m.id);
    if (db.setting("archived-" + m.id)) throw Error("Release was archived.");
    const r = { sha, base: plan.base, release: m.id };
    pendingReceipt(db, key, r);
    show(
      "Uploading",
      "Sending approved content to GitHub master · " + sha.slice(0, 8),
    );
    try {
      await push(dir, s.workspace, sha);
    } catch {
      const observed = await upstream(s.workspace).catch(() => null);
      if (observed === plan.base) {
        db.db
          .prepare("UPDATE jobs SET deployment=NULL,url=NULL WHERE id=?")
          .run(key);
        throw Error(
          "GitHub did not accept the push. Check Windows GitHub sign-in and repository permissions.",
        );
      }
      if (observed !== sha)
        throw Error(
          "Push result unknown. Recheck GitHub before another attempt.",
        );
    }
    show("Building", "GitHub received the commit. Waiting for Vercel.");
  });
  await confirmLive(
    db,
    key,
    receipt.parse(db.setting("production-" + key)),
    s,
    show,
  );
}
export function liveError(e: unknown) {
  if (e instanceof z.ZodError)
    return "Production response did not match the expected identity. Check the deployment.";
  return safeError(e);
}
