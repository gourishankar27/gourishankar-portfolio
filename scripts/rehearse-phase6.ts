// Runs only against a disposable SQLite profile, a file-system Git repository
// and loopback builds. No GitHub or Vercel integration is selected.
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { Store } from "../studio/db";
import { backup, recover } from "../studio/backup";
import { prepare } from "../studio/release";
import { channel as githubFixture } from "../studio/publish/live-git";
import { readURL } from "../studio/publish/probes";
import type { LiveServices } from "../studio/publish/live";
import { publishAction } from "../studio/publish/jobs";
import { snapshot, validate, type Manifest } from "../studio/publish/package";
import {
  git,
  head,
  upstream,
  review,
  stage,
  push,
  sync,
} from "../studio/publish/live-git";
import { localPort, stopListener } from "../studio/publish/runtime";
import { root, hash } from "../studio/paths";

async function run() {
  assert.equal(process.env.STUDIO_OFFLINE, "1");
  assert.equal(localPort, 3622);
  const sandbox = resolve(
    process.env.LOCALAPPDATA!,
    "GShankarPortfolio/Review7/rehearsals",
  );
  mkdirSync(sandbox, { recursive: true });
  const dir = mkdtempSync(join(sandbox, "journal-"));
  const db = new Store(join(dir, "store"));
  const w = {
    checkout: join(dir, "checkout"),
    origin: join(dir, "bare.git").replaceAll("\\", "/"),
  };
  const id = "fixture-prism-lab",
    key = "article:" + id,
    title = "Prism fixture protocol",
    project = "vision-guided-diff-physics";
  const url = "http://127.0.0.1:" + localPort;
  const request = () => randomUUID();
  const action = async (payload: object) =>
    (await publishAction(db, payload, true)) as {
      id: string;
      verified: string | null;
      state: string;
      detail: string;
    };
  async function publish(m: Manifest) {
    await action({
      op: "approve",
      reviewed: true,
      release: m.id,
      digest: m.digest,
    });
    const j = await action({
      op: "publish",
      release: m.id,
      digest: m.digest,
      confirmed: true,
      request: request(),
    });
    assert(j.verified, j.state + " " + j.detail);
    return j.id;
  }
  async function commit(m: Manifest) {
    const plan = await review(db, w);
    assert.equal(plan.base, await upstream(w));
    assert.deepEqual(plan.changes.map((c) => c.path).sort(), [
      "src/content/published.json",
      "src/snapshot/extensions.json",
    ]);
    let tip = "";
    await stage(db, w, m, plan, async (work, sha) => {
      assert.equal(resolve(w.origin), join(dir, "bare.git"));
      await push(work, w, sha);
      tip = sha;
    });
    await sync(w, plan.base, tip);
    assert.equal(await head(w), tip);
    assert.equal(await upstream(w), tip);
    assert.equal((await review(db, w)).changes.length, 0);
    console.log("Isolated Git fast-forward and no-change review passed");
  }
  async function inspect(visible: boolean) {
    const paths = [
      "/projects/" + project,
      "/journal",
      "/publications",
      "/feed.xml",
      "/sitemap.xml",
    ];
    for (const path of paths) {
      const r = await fetch(url + path);
      assert.equal(r.status, 200);
      const text = await r.text();
      assert.equal(text.includes("/articles/" + id), visible, path);
      assert(!text.includes("private-control-fixture"));
    }
    assert.equal(
      (await fetch(url + "/articles/" + id)).status,
      visible ? 200 : 404,
    );
    const b = await chromium.launch();
    try {
      const p = await b.newPage();
      await p.goto(url, { waitUntil: "networkidle" });
      await p.keyboard.press("Control+k");
      await p.getByRole("searchbox", { name: "Question" }).fill("prismprobe");
      await p.waitForTimeout(350);
      assert.equal(
        await p.locator('#answers a[href="/articles/' + id + '"]').count(),
        visible ? 1 : 0,
      );
      if (visible) {
        await p.goto(url + "/articles/" + id);
        assert(await p.locator('main img[src*="phase6a1"]').count());
      }
    } finally {
      await b.close();
    }
    console.log(
      "Article route, project, journal, publications, RSS, sitemap and local search verified",
      visible,
    );
  }
  try {
    db.initialize("");
    await git(dir, "init", "--bare", "--initial-branch=master", w.origin);
    await git(w.origin, "fetch", "--no-tags", root, "HEAD:refs/heads/master");
    await git(dir, "clone", "--no-hardlinks", w.origin, w.checkout);
    assert.deepEqual((await review(db, w)).changes, []);
    const initial = snapshot(db);
    db.save(
      [id, "private-control-fixture"].map((slug, i) => ({
        kind: "article" as const,
        id: slug,
        base: 0,
        data: {
          author: "Lab fixture",
          title: i ? "Control fixture only" : title,
          projectIds: [project],
          summary: "Synthetic publication workflow fixture.",
          topics: ["prismprobe"],
          sources: ["/projects/" + project + "#controllability"],
          body:
            "## Method\n\nSynthetic release rehearsal.\n\n![Recorded graph](/projects/" +
            project +
            "/phase6a1-lateral-confirmation.svg)\n\n[Method](/projects/" +
            project +
            "#controllability)",
          publishedAt: null,
        },
      })),
    );
    assert.equal(snapshot(db).revision, initial.revision);
    const first = await prepare(db, undefined, console.log);
    const original = await publish(first);
    await inspect(false);
    db.transition(key, 1, "review");
    db.transition(key, 1, "approved", true);
    const b = backup(db);
    const second = await prepare(db, undefined, console.log);
    await publish(second);
    await inspect(true);
    await commit(second);
    const rolled = await action({
      op: "restore",
      job: original,
      confirmed: true,
      request: request(),
    });
    assert.equal(rolled.state, "Rolled back", rolled.detail);
    await inspect(false);
    db.transition(key, 1, "withdrawn", true);
    assert.throws(() => validate(db, second.id, true));
    const restored = recover(db, join(db.dir, "backups", b.id));
    const copy = new Store(join(db.dir, "restores", restored.id));
    try {
      assert.equal(copy.get(key).approved, null);
      assert.equal(copy.get(key).state, "withdrawn");
      assert.equal(
        snapshot(copy).data.records.published instanceof Array,
        true,
      );
    } finally {
      copy.close();
    }
    const last = await prepare(db, undefined, console.log);
    await publish(last);
    await inspect(false);
    await commit(last);
    // The bare repository already accepted the withdrawal. Recheck exactly that
    // commit first with a delayed status, then through a loopback-only reader.
    const sha = await upstream(w),
      base = await git(w.checkout, "rev-parse", sha + "^");
    const prior = randomUUID(),
      before = db.db.prepare("SELECT count(*) n FROM releases").get()!.n;
    db.db
      .prepare(
        "INSERT INTO jobs (id,request,release,operation,target,state,detail,started,updated,pid,deployment) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
      )
      .run(
        prior,
        request(),
        last.id,
        "goLive",
        githubFixture,
        "Publication stopped",
        "Synthetic delayed receipt",
        "fixture",
        "fixture",
        process.pid,
        sha,
      );
    db.put("production-" + prior, { base, sha, release: last.id });
    const services: LiveServices = {
      workspace: w,
      baseline: base,
      attempts: 1,
      wait: async () => {},
      read: readURL(url),
      status: async () => ({ state: "pending" }),
    };
    const retry = async (job: string) =>
      (await publishAction(
        db,
        { op: "checkLive", job, request: request() },
        true,
        services,
      )) as {
        id: string;
        verified: string | null;
        state: string;
        detail: string;
      };
    const pending = await retry(prior);
    assert(!pending.verified);
    services.status = async (id) => {
      assert.equal(id, sha);
      return {
        state: "success",
        url: "https://vercel.com/gourishankar27s-projects/gourishankar-portfolio/local-fixture",
      };
    };
    const confirmed = await retry(pending.id);
    assert(confirmed.verified, confirmed.detail);
    assert.equal(await upstream(w), sha);
    assert.equal(
      db.db.prepare("SELECT count(*) n FROM releases").get()!.n,
      before,
    );
    console.log("Delayed receipt confirmed without a new build or commit");
    assert.deepEqual(snapshot(db).data.records.published, []);
    const img = "share/" + project + ".jpg";
    for (const manifest of [first, second, last]) {
      const file = join(
        db.dir,
        "releases",
        manifest.id,
        "site",
        ".next/server/app",
        img + ".body",
      );
      assert.equal(
        hash(readFileSync(file)),
        hash(
          readFileSync(
            join(
              db.dir,
              "releases",
              first.id,
              "site",
              ".next/server/app",
              img + ".body",
            ),
          ),
        ),
      );
    }
    console.log(
      "PASS local publication, verified rollback, withdrawal, restore and unchanged social image",
    );
  } finally {
    await stopListener(db, localPort);
    db.close();
  }
}
run().catch((e) => {
  console.error(e.message.slice(0, 200));
  process.exitCode = 1;
});
