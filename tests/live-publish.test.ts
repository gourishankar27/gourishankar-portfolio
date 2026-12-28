import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
  readFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store } from "../studio/db";
import { emit } from "../studio/project";
import {
  location,
  simulation,
  snapshot,
  index,
  type Manifest,
} from "../studio/publish/package";
import { publishAction } from "../studio/publish/jobs";
import {
  git,
  head,
  upstream,
  push,
  sync,
  stage,
  checkBase,
  matchesStudioMerge,
  review,
} from "../studio/publish/live-git";
import {
  parseStatus,
  verifyLive,
  previewLive,
  type LiveServices,
} from "../studio/publish/live";

const sha = "a".repeat(40);
const base = "b".repeat(40);
const url =
  "https://vercel.com/gourishankar27s-projects/gourishankar-portfolio/fixture";

test("Only the exact commit and the expected Vercel project can confirm deployment", () => {
  function response(state: string, target_url = url, context = "Vercel") {
    return { sha, statuses: [{ state, target_url, context }] };
  }
  assert.equal(parseStatus(response("success"), sha).state, "success");
  assert.equal(parseStatus(response("error"), sha).state, "failure");
  assert.equal(
    parseStatus(response("success", url, "Unrelated"), sha).state,
    "pending",
  );
  assert.throws(() => parseStatus(response("success"), base));
  assert.throws(() =>
    parseStatus(
      response("success", url.replace("portfolio", "elsewhere")),
      sha,
    ),
  );
  assert.throws(() =>
    parseStatus(response("success", url + "?next=other"), sha),
  );
});

function services(
  checkout: string,
  origin: string,
  baseline: string,
): LiveServices {
  return {
    workspace: { checkout, origin },
    baseline,
    attempts: 2,
    status: async () => ({ state: "success", url }),
    wait: async () => {},
    read: async () => {
      throw Error("Unexpected probe");
    },
  };
}
test("A stale domain, delayed build or failed deployment never counts as live", async () => {
  const dir = mkdtempSync(join(tmpdir(), "gs-marker-"));
  const db = new Store(dir);
  try {
    const release = randomUUID(),
      s = services("", "", base);
    const check = () =>
      verifyLive(
        db,
        { id: release } as Manifest,
        { base, sha, release },
        s,
        () => {},
      );
    let probes = 0;
    s.read = async (path) => {
      probes++;
      assert.equal(path, "/release-id.txt?check=" + sha);
      return {
        code: 200,
        type: "text/plain",
        redirect: "",
        bytes: Buffer.from("previous"),
      };
    };
    await assert.rejects(check(), /pending/);
    assert.equal(probes, 2);
    s.status = async () => ({ state: "pending" });
    await assert.rejects(check(), /pending/);
    s.status = async () => ({ state: "failure", url });
    await assert.rejects(check(), /failed deployment/);
    assert.equal(probes, 2);
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("The owner command requires confirmation and forbids injected destinations and files", async () => {
  const dir = mkdtempSync(join(tmpdir(), "gs-gate-"));
  const db = new Store(dir);
  try {
    const c = {
      op: "goLive",
      fingerprint: "a".repeat(64),
      request: randomUUID(),
    };
    await assert.rejects(publishAction(db, c));
    for (const extra of [
      { confirmed: false },
      { origin: "elsewhere" },
      { branch: "main" },
      { paths: ["owner.key"] },
    ]) {
      await assert.rejects(
        publishAction(db, { ...c, confirmed: true, ...extra }),
      );
    }
    await assert.rejects(
      publishAction(db, { op: "reviewLive" }),
      /original Windows Studio profile/,
    );
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("Studio accepts only the reviewed Phase 5 merge with the exact parents and unchanged tree", async () => {
  const dir = mkdtempSync(join(tmpdir(), "gs-merge-"));
  const local = (...args: string[]) =>
    git(
      dir,
      "-c",
      "user.name=Test",
      "-c",
      "user.email=local@example.invalid",
      ...args,
    );
  try {
    await local("init", "-b", "master");
    await local("commit", "--allow-empty", "-m", "Previous master");
    const previous = await local("rev-parse", "HEAD");
    const empty = await local("rev-parse", "HEAD^{tree}");
    await local("switch", "-c", "feature/g-shankar-2.0-phase-5");
    writeFileSync(join(dir, "release-id.txt"), randomUUID());
    await local("add", "release-id.txt");
    await local("commit", "-m", "Studio");
    const feature = await local("rev-parse", "HEAD");
    await local("switch", "master");
    await local("merge", "--no-ff", "-m", "Integrate Studio", feature);
    const merge = await local("rev-parse", "HEAD");
    assert(await matchesStudioMerge(dir, merge, previous));
    assert(!(await matchesStudioMerge(dir, merge, feature)));
    assert(!(await matchesStudioMerge(dir, feature, previous)));
    const changed = await local(
      "commit-tree",
      empty,
      "-p",
      previous,
      "-p",
      feature,
      "-m",
      "Different tree",
    );
    assert(!(await matchesStudioMerge(dir, changed, previous)));
    await local("commit", "--allow-empty", "-m", "Unreviewed follow-up");
    assert(
      !(await matchesStudioMerge(
        dir,
        await local("rev-parse", "HEAD"),
        previous,
      )),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  }
});

test("An isolated master publishes only reviewed bytes, refuses stale approvals and supports the next edit", async () => {
  const dir = mkdtempSync(join(tmpdir(), "gs-master-"));
  const checkout = join(dir, "production"),
    origin = join(dir, "remote.git").replaceAll("\\", "/");
  const db = new Store(join(dir, "owner"));
  const local = (...args: string[]) => git(checkout, ...args);
  try {
    db.initialize("");
    mkdirSync(checkout);
    emit(db, checkout, snapshot(db).data);
    await local("init", "-b", "master");
    await local("config", "core.autocrlf", "false");
    await local("add", "public", "src");
    await local(
      "-c",
      "user.name=Test",
      "-c",
      "user.email=local@example.invalid",
      "commit",
      "-m",
      "Seed",
    );
    await local("clone", "--bare", "--no-hardlinks", checkout, origin);
    await local("remote", "add", "origin", origin);
    const s = services(checkout, origin, await local("rev-parse", "HEAD")),
      w = s.workspace;
    assert.equal(await head(w), s.baseline);
    await assert.rejects(
      head({ ...w, origin: origin + "-wrong" }),
      /original production/,
    );
    await assert.rejects(checkBase(w, s.baseline, sha), /outside Studio/);
    const d = db.get("home:home");
    db.save([
      { ...d, base: d.rev, data: { ...d.data, intro: "Local rehearsal only" } },
    ]);
    assert.deepEqual((await previewLive(db, s)).changes, []);
    db.transition(d.key, d.rev + 1, "review");
    db.transition(d.key, d.rev + 1, "approved", true);
    const plan = await previewLive(db, s);
    assert.deepEqual(
      plan.changes.map(({ action, path, fields }) => ({
        action,
        path,
        fields,
      })),
      [
        {
          action: "Replace",
          path: "src/snapshot/home.json",
          fields: ["intro"],
        },
      ],
    );
    assert.equal(plan.changes[0].preview?.[0].after, "Local rehearsal only");
    const c = {
      op: "goLive",
      confirmed: true,
      fingerprint: "f".repeat(64),
      request: randomUUID(),
    };
    await publishAction(db, c, true, s);
    await publishAction(db, c, true, s);
    const jobs = db.db.prepare("SELECT state,detail FROM jobs").all();
    assert.equal(jobs.length, 1);
    assert.equal(jobs[0].state, "Publication stopped");
    assert.match(String(jobs[0].detail), /Review the release again/);
    assert.equal(await upstream(w), plan.base);
    const id = randomUUID(),
      upload = join(location(db, id), "upload");
    const snap = snapshot(db);
    emit(db, upload, snap.data);
    writeFileSync(join(upload, "public/release-id.txt"), id);
    const m = {
      id,
      revision: plan.revision,
      target: simulation("local"),
      upload: index(upload, []),
      assets: [...snap.data.assets.keys()],
    } as Manifest;
    const abort = async () =>
      assert.fail("No commit should enter the upload step");
    await assert.rejects(
      stage(
        db,
        w,
        m,
        {
          ...plan,
          changes: [{ path: "studio/owner.key", action: "Add", fields: [] }],
        },
        abort,
      ),
      /allowlist/,
    );
    const home = join(upload, "src/snapshot/home.json"),
      original = readFileSync(home);
    writeFileSync(home, "tampered");
    await assert.rejects(stage(db, w, m, plan, abort), /file changed/);
    writeFileSync(home, original);
    let tip = "";
    await stage(db, w, m, plan, async (dir, commit) => {
      tip = commit;
      assert.equal(await git(dir, "rev-parse", commit + "^"), plan.base);
      await push(dir, w, commit);
    });
    await assert.rejects(checkBase(w, plan.base, plan.base), /moved/);
    await sync(w, plan.base, tip);
    await sync(w, plan.base, tip);
    assert.equal(await head(w), tip);
    assert.equal(
      await local("diff", "--name-only", plan.base, tip),
      "public/release-id.txt\nsrc/snapshot/home.json",
    );
    assert.deepEqual((await review(db, w)).changes, []);
    db.put("production-accepted", { base: plan.base, sha: tip, release: id });
    assert.equal((await previewLive(db, s)).base, tip);
    writeFileSync(join(checkout, "private.txt"), "stay local");
    await assert.rejects(head(w), /local edits/);
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  }
});
