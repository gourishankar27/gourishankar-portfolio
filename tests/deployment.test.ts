import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store } from "../studio/db";
import {
  target,
  assertDestination,
  pin,
  safeError,
  deploymentHost,
  type Facts,
} from "../studio/publish/targets";
import {
  provider,
  readDeployment,
  type Provider,
  cli,
} from "../studio/publish/provider";
import {
  deliver,
  interrupt,
  publishAction,
  statusPage,
} from "../studio/publish/jobs";
import { protection } from "../studio/publish/probes";
import { processEnv } from "../studio/publish/runtime";
import {
  type Manifest,
  snapshot,
  simulation,
  index,
  seal,
  validate,
} from "../studio/publish/package";
const grant = pin.parse({
  environment: "review",
  provider: "vercel",
  scope: "example",
  account: "test-user",
  team: "team_1234567890",
  project: "prj_0123456789",
  name: "g-shankar-night-sky-review",
  host: "g-shankar-night-sky-review.vercel.app",
  permission: "protected-review",
  placeholder: "dpl_fake",
  personalUse: true,
  protectedProbe: true,
  sharedQuota: true,
  previousReviewed: true,
});
const facts: Facts = {
  provider: "vercel",
  id: grant.project,
  owner: grant.team,
  account: grant.account,
  team: grant.team,
  name: grant.name,
  scope: grant.scope,
  domains: [grant.host],
  unsafe: false,
  git: false,
  plan: "hobby",
  protection: "all",
  placeholderReady: true,
  quota: [
    "CDN Requests",
    "Fast Data Transfer",
    "Active CPU",
    "Function Invocations",
    "Fast Origin Transfer",
    "Provisioned Memory",
  ].map((name) => ({
    name,
    used: 1,
    limit: 100,
    unit: "requests",
    overage: "blocked",
  })),
};
const release: Manifest = {
  schema: 2,
  version: 1,
  created: new Date().toISOString(),
  commit: "fixture",
  revision: "rev",
  rows: [],
  routes: [],
  assets: [],
  unused: [],
  edges: [],
  withdrawals: [],
  upload: {},
  size: 0,
  build: {},
  flags: {},
  checks: 0,
  warnings: [],
  changes: [],
  featured: [],
  target: grant,
  id: randomUUID(),
  digest: "b".repeat(64),
};
test("A beta target can be staged privately but cannot upload without explicit digest and verified private source", () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "gs-beta-gate-")));
  try {
    const file = join(db.dir, "beta-grant.json");
    const beta = {
      ...grant,
      permission: "prepare-beta",
      environment: "beta",
      name: "g-shankar-night-sky-beta",
      host: "g-shankar-night-sky-beta.vercel.app",
    };
    writeFileSync(file, JSON.stringify(beta));
    const m = { ...release, target: target(db, "beta", false) };
    assert.throws(() => provider(db, m), /separate decision/);
    writeFileSync(
      file,
      JSON.stringify({
        ...beta,
        permission: "public-beta",
        betaDigest: m.digest,
      }),
    );
    assert.throws(() => provider(db, m), /verified private project/);
    writeFileSync(
      join(db.dir, "review-grant.json"),
      JSON.stringify({ ...grant, project: "prj_1234567891" }),
    );
    assert.throws(() => provider(db, m), /Verify the private release/);
  } finally {
    db.close();
  }
});
const request = randomUUID();
const d = {
  id: "dpl_example",
  url: "https://" + grant.name + "-abc-example.vercel.app",
  ready: true,
};
test("Account, destination and quota must all agree with the approved project", () => {
  const check = (over: Partial<Facts>) =>
    assertDestination(grant, { ...facts, ...over }, grant, release.digest);
  assert.deepEqual(check({}), { max: 1, warning: false });
  for (const bad of [
    { account: "another" },
    { id: "prj_other" },
    { team: "team_other" },
    { owner: "team_other" },
    { name: "gourishankar-portfolio" },
    { provider: "simulation" as const },
    { git: true },
    { unsafe: true },
    { domains: [] },
    { domains: [grant.host, "gshankar.me"] },
    { domains: ["*.gshankar.me"] },
    { protection: "none" },
    { placeholderReady: false },
    { plan: "pro" },
    { quota: [] },
    { quota: facts.quota.map((x) => ({ ...x, used: 90 })) },
    { quota: facts.quota.map((x) => ({ ...x, overage: "charged" })) },
  ])
    assert.throws(() => check(bad));
  assert(
    check({ quota: facts.quota.map((x) => ({ ...x, used: 70 })) }).warning,
  );
  assert.throws(() =>
    assertDestination(grant, facts, undefined, release.digest),
  );
  assert.throws(() => pin.parse({ ...grant, project: "../../prod" }));
  assert.throws(() => pin.parse({ ...grant, host: "www.gshankar.me" }));
  assert.throws(() => pin.parse({ ...grant, token: "arbitrary" }));
  const beta = { ...grant, environment: "beta" as const };
  assert.throws(() =>
    assertDestination(
      beta,
      { ...facts, protection: "all_except_custom_domains" },
      beta,
      release.digest,
    ),
  );
});
test("Provider receipts bind the requested job, environment, project and URL", () => {
  const receipt = {
    uid: d.id,
    url: new URL(d.url).hostname,
    projectId: grant.project,
    readyState: "READY",
    target: null,
    meta: { studioJob: request, studioRelease: release.id },
  };
  assert.deepEqual(readDeployment(receipt, grant, release, request), d);
  for (const patch of [
    { readyState: "ERROR" },
    { readyState: "CANCELED" },
    { meta: {} },
    { projectId: "prj_other" },
    { target: "production" },
    { url: "gshankar.me" },
    { uid: null },
  ])
    assert.throws(() =>
      readDeployment({ ...receipt, ...patch }, grant, release, request),
    );
  assert.throws(() =>
    deploymentHost(
      grant,
      new URL(d.url).hostname + "?bypass=secret",
      grant.scope,
    ),
  );
});
test("Anonymous challenge must exclude actual content and fake login success", async () => {
  const check = (code: number, text = "", redirect = "") =>
    protection(
      async () => ({
        code,
        bytes: Buffer.from(text),
        redirect,
        type: "text/html",
      }),
      ["/", "/api/og"],
    );
  await check(401);
  await check(307, "", "https://vercel.com/login");
  for (const failed of [
    () => check(401, "%PDF-"),
    () => check(403, "Gourishankar Bansode"),
    () => check(200, "Sign in"),
    () => check(307, "", "https://vercel.com.external.invalid"),
  ])
    await assert.rejects(failed);
});
const fake = (changes: Partial<Provider> = {}): Provider => ({
  inspect: async () => {},
  upload: async () => d,
  find: async () => undefined,
  verify: async () => 95,
  ...changes,
});
test("Interrupted publication checks provider metadata without uploading twice", async () => {
  let uploads = 0;
  const p = fake({
    upload: async () => {
      uploads++;
      return d;
    },
  });
  const run = (api: Provider, recover = false) =>
    deliver(
      release,
      request,
      api,
      () => {},
      () => {},
      undefined,
      recover,
    );
  await assert.rejects(run(p, true));
  assert.equal(uploads, 0);
  assert.equal((await run({ ...p, find: async () => d })).count, 95);
  assert.equal(uploads, 0);
  await run(p);
  assert.equal(uploads, 1);
});
for (const [stage, reason] of [
  ["inspect", "expired session"],
  ["find", "network interruption"],
  ["upload", "failed build"],
  ["verify", "incorrect release"],
] as const) {
  test("Stop on " + reason, async () => {
    let uploads = 0;
    const api = fake({
      upload: async () => {
        uploads++;
        return d;
      },
      [stage]: async () => {
        throw Error(reason);
      },
    });
    await assert.rejects(
      deliver(
        release,
        request,
        api,
        () => {},
        () => {},
      ),
      new RegExp(reason),
    );
    if (stage !== "verify") assert.equal(uploads, 0);
  });
}
test("Provider authentication and credential redaction remain separate", async () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "gs-noauth-")));
  try {
    const dir = join(db.dir, "tools/node_modules/vercel/dist");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "vc.js"), "throw Error('Should not execute')");
    writeFileSync(
      join(dir, "../package.json"),
      JSON.stringify({ version: "69.10.0" }),
    );
    await assert.rejects(cli(db, [], db.dir), /Sign in/);
    await assert.rejects(
      publishAction(db, {
        op: "prepare",
        environment: "review",
        simulation: false,
        request,
      }),
      /authorization/,
    );
    await assert.rejects(
      publishAction(db, {
        op: "prepare",
        environment: "beta",
        simulation: false,
        request,
        command: "echo",
      }),
    );
    assert(
      !Object.keys(processEnv()).some((k) =>
        /^VERCEL_(TOKEN|PROJECT_ID|ORG_ID)$|STUDIO_HOME/.test(k),
      ),
    );
    for (const s of [
      "Bearer redacted",
      "C:\\Users\\redacted",
      "token=redacted",
      "https://redacted.invalid",
    ])
      assert(!safeError(Error(s)).includes("redacted"));
  } finally {
    db.close();
  }
});
test("A lost worker cannot silently resume or overwrite confirmed history after restart", async () => {
  const dir = mkdtempSync(join(tmpdir(), "gs-worker-"));
  let db = new Store(dir);
  try {
    const put = db.db.prepare(
      "INSERT INTO jobs (id,request,operation,target,state,detail,started,updated,pid) VALUES(?,?,'prepare','simulation','Preparing','pending','yesterday','now',?)",
    );
    put.run(randomUUID(), request, 2147483647);
    assert.throws(() => put.run(randomUUID(), randomUUID(), process.pid));
    db.close();
    db = new Store(dir);
    interrupt(db);
    assert.equal(
      db.db.prepare("SELECT state FROM jobs").get()?.state,
      "Interrupted",
    );
    const j = randomUUID();
    db.db
      .prepare(
        "INSERT INTO jobs (id,request,operation,target,state,detail,started,updated,pid) VALUES(?,?,'prepare','simulation','Preparing','test','now','now',?)",
      )
      .run(j, randomUUID(), process.pid);
    await assert.rejects(
      publishAction(db, {
        op: "prepare",
        environment: "local",
        simulation: true,
        request: randomUUID(),
      }),
      /active/,
    );
  } finally {
    db.close();
  }
});
test("Stale or altered releases, missing files, unapproved deployment and unsafe restore are rejected", async () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "gs-gates-")));
  try {
    db.initialize("");
    const snap = snapshot(db),
      id = randomUUID(),
      dir = join(db.dir, "releases", id),
      upload = join(dir, "upload"),
      site = join(dir, "site");
    for (const path of [
      upload,
      ...[
        "public",
        ".next/static",
        ".next/server/app",
        ".next/server/chunks",
      ].map((x) => join(site, x)),
    ])
      mkdirSync(path, { recursive: true });
    const asset = join(upload, "photo.jpg");
    writeFileSync(asset, "approved");
    const m: Manifest = {
      schema: 2,
      id,
      version: 1,
      created: new Date().toISOString(),
      commit: "dummy",
      revision: snap.revision,
      rows: snap.rows,
      routes: snap.routes,
      assets: [],
      unused: [],
      edges: snap.edges,
      withdrawals: [],
      upload: index(upload, []),
      build: index(site, [], true),
      size: 8,
      flags: {},
      target: simulation("review"),
      checks: 0,
      warnings: [],
      changes: [],
      featured: [],
      digest: "",
    };
    m.digest = seal(m);
    db.db
      .prepare("INSERT INTO releases VALUES(?,?,?,?)")
      .run(id, m.created, "validated", JSON.stringify(m));
    writeFileSync(join(dir, "manifest.json"), JSON.stringify(m));
    validate(db, id);
    const payload = {
      op: "publish",
      release: id,
      digest: m.digest,
      request,
      confirmed: true,
    };
    await assert.rejects(publishAction(db, payload), /deliberate approval/);
    await assert.rejects(publishAction(db, { ...payload, confirmed: false }));
    await publishAction(db, {
      op: "approve",
      release: id,
      digest: m.digest,
      reviewed: true,
    });
    unlinkSync(asset);
    assert.throws(() => validate(db, id), /integrity/);
    writeFileSync(asset, "tampered");
    assert.throws(() => validate(db, id), /integrity/);
    writeFileSync(asset, "approved");
    const doc = db.get("home:home");
    db.save([
      {
        ...doc,
        base: doc.rev,
        data: { ...doc.data, intro: "Private test of stale approved content." },
      },
    ]);
    db.transition(doc.key, doc.rev + 1, "review", true);
    db.transition(doc.key, doc.rev + 1, "approved", true);
    assert.throws(() => validate(db, id), /Stale/);
    assert.throws(() => validate(db, id, true), /home/);
    await publishAction(db, payload, true);
    await publishAction(db, payload, true);
    const report = statusPage(db);
    assert.equal(report.queue.length, 1);
    assert.equal(report.queue[0].state, "Deployment failed");
    assert.equal(report.channels.length, 0);
    await assert.rejects(
      publishAction(db, {
        op: "restore",
        job: report.queue[0].id,
        request: randomUUID(),
        confirmed: true,
      }),
      /verified/,
    );
  } finally {
    db.close();
  }
});
