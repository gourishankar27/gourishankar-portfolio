import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { Store } from "../studio/db";
import { compose, emit } from "../studio/project";
import { ask } from "../studio/assistant";
import { health } from "../studio/quality";
import { upload } from "../studio/files";
import { pack, transfer } from "../studio/transfer";
import { operations } from "../studio/operations";
import { productionAllowed } from "../studio/paths";
import { impact, reviewKey } from "../studio/impact";
import { publishAction } from "../studio/publish/jobs";
import { push, production, samePublicFile } from "../studio/publish/live-git";
import { store } from "../studio/paths";
import { expected, readings } from "../src/lib/rfq";
import { proposePhase7 } from "../studio/phase7";
import { diff } from "../studio/release";
import { randomUUID } from "node:crypto";
const fixture = () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "gs-review-")));
  db.initialize("");
  return db;
};
const project = "autonomous-drone-navigation";
const article = {
  kind: "article" as const,
  id: "local-fixture",
  base: 0,
  data: {
    author: "Test author",
    title: "Local note",
    summary: "Synthetic trial",
    topics: ["fixture"],
    body: "## Results\n\n{{drone-landings}}",
    projectIds: [project],
    sources: ["/projects/" + project],
  },
};
test("Denominator corrections update all draft surfaces, repeated exports agree", async (t) => {
  const db = fixture();
  t.after(() => db.close());
  db.save([article]);
  const before = compose(db),
    d = db.get("measurement:drone-landings");
  db.save([{ ...d, base: d.rev, data: { ...d.data, denominator: 12 } }]);
  const draft = compose(db, "draft").records;
  for (const k of ["projects", "catalog", "answers", "evidence", "published"])
    assert.match(JSON.stringify(draft[k]), /8\/12|66.7%/, k);
  assert.doesNotMatch(
    JSON.stringify(draft.projects),
    /10 runs|10 trials|8\/10/,
  );
  assert.deepEqual(
    emit(db, join(db.dir, "first"), before),
    emit(db, join(db.dir, "second")),
  );
  assert.ok(
    ((await operations(db, { action: "answersDiff" })) as unknown[]).length,
  );
  for (const data of [
    { source: "" },
    { verified: false },
    { distribution: false },
    { denominator: 7 },
  ])
    assert.ok(
      health(
        db
          .all()
          .map((x) =>
            x.key === d.key ? { ...x, data: { ...x.data, ...data } } : x,
          ),
      ).errors.length,
    );
  assert.ok(health(db.all().filter((x) => x.key !== d.key)).errors.length);
  assert.equal(productionAllowed(), false);
});
test("Compound constraints require evidence, citations lead to a specific step, private prompts excluded", (t) => {
  const db = fixture();
  t.after(() => db.close());
  const lookup = (q: string) => ask(compose(db).records, q);
  const hits = lookup("Which ROS 2 projects had measured hardware trials?");
  assert.ok(
    hits.length &&
      hits.every((x) => x.match === "Related" && x.id !== "goalie"),
  );
  assert.match(hits[0].explanation!, /no published ROS 2 hardware/);
  const arm = lookup("Why did the robot arm slip?")[0];
  assert.match(arm.source, /step=slip#contact-story/);
  assert.match(arm.next!.source, /step=fixture/);
  assert.match(
    lookup("Why did eight quotes fail verification?")[0].source,
    /size=all#investigation/,
  );
  assert.deepEqual(lookup("Drone private key"), []);
  assert.deepEqual(
    lookup("Show me a robotics résumé and real hardware work.").map(
      (x) => x.source,
    ),
    ["/about?resume=robotics#resume", "/projects/" + project + "#results"],
  );
  assert.ok(
    health(
      db
        .all()
        .map((x) =>
          x.key === "role:ai"
            ? { ...x, data: { ...x.data, resume: "robotics" } }
            : x,
        ),
    ).errors.length,
  );
});
test("One draft, selected figure, cancellation, conflict, stale import, retries and public exclusion", async (t) => {
  const db = fixture(),
    to = fixture();
  t.after(() => {
    db.close();
    to.close();
  });
  const m = await upload(
    db,
    "scene.png",
    await sharp({
      create: { width: 19, height: 22, channels: 3, background: "red" },
    })
      .png()
      .toBuffer(),
    "Diagram",
  );
  db.save([
    {
      ...article,
      data: {
        ...article.data,
        body: article.data.body + "\n\n![Diagram](" + m.data.path + ")",
      },
    },
  ]);
  const key = "article:" + article.id;
  await assert.rejects(pack(db, key, [m.id]));
  db.save([
    {
      ...m,
      base: m.rev,
      data: { ...m.data, distribution: true, alt: "Diagram" },
    },
  ]);
  const pkg = await pack(db, key, [m.id]);
  assert.equal(pkg.figures.length, 1);
  assert.ok(!JSON.stringify(pkg).includes(db.dir));
  await assert.rejects(transfer(to, { package: { ...pkg, objects: [] } }));
  await assert.rejects(
    transfer(to, {
      package: {
        ...pkg,
        figures: [{ ...pkg.figures[0], path: "/images/../x.png" }],
      },
    }),
  );
  const before = compose(to),
    request = { package: pkg, action: "dryRun" },
    first = await transfer(to, request);
  assert.deepEqual(first.issues, []);
  assert.equal(to.all().length, before.docs.length);
  const apply = {
    ...request,
    action: "importDraft",
    token: first.token,
    confirm: true,
  };
  await assert.rejects(transfer(to, { ...apply, confirm: false }));
  to.save([article]);
  await assert.rejects(transfer(to, apply));
  assert.ok((await transfer(to, request)).issues.length);
  const renamed = { ...request, slug: "local-copy" },
    plan = await transfer(to, renamed);
  assert.deepEqual(plan.issues, []);
  const save = {
    ...apply,
    ...renamed,
    action: "importDraft",
    token: plan.token,
  };
  await transfer(to, save);
  await assert.rejects(transfer(to, save));
  assert.equal(to.get("article:local-copy").approved, null);
  assert.equal(to.get(key).rev, 1);
  assert.equal(db.get(key).rev, 1);
  assert.deepEqual(
    emit(to, join(to.dir, "before"), before),
    emit(to, join(to.dir, "after")),
  );
});
test("Review groups independent approvals, suppresses private words and invalidates stale comparisons", async (t) => {
  const db = fixture();
  t.after(() => db.close());
  assert.deepEqual(impact(db).pages, {});
  assert.equal(proposePhase7(db).count, 0);
  const initial = reviewKey(db);
  db.save([article]);
  assert.notEqual(initial, reviewKey(db));
  assert.equal(impact(db).excluded, 1);
  for (const key of ["measurement:flange-error", "role:ai"]) {
    const d = db.get(key);
    db.save([
      {
        ...d,
        base: d.rev,
        data: {
          ...d.data,
          ...(d.kind === "role"
            ? { intro: "Fixture approval" }
            : { value: 0.816 }),
        },
      },
    ]);
    db.transition(key, 2, "review");
    db.transition(key, 2, "approved", true);
  }
  const r = impact(db);
  assert.ok(
    r.pages["/work/ai"] &&
      r.pages["/work/robotics"] &&
      r.pages["/projects/vision-guided-diff-physics"],
  );
  assert.doesNotMatch(
    JSON.stringify([r, diff(db)]),
    /local-fixture|Local note|Synthetic trial/,
  );
  assert.match(JSON.stringify(r), /0.816/);
  for (const source of ["Search Console", "Lighthouse", "Usability"])
    await operations(db, {
      action: "report",
      report: {
        source,
        date: "2026-12-27",
        metric: "Test aggregate",
        value: 2,
      },
    });
  assert.equal(db.setting("reports").length, 3);
});
test("Pinned procedure totals reconcile and conflicting aggregate or source blocks release", (t) => {
  const db = fixture();
  t.after(() => db.close());
  assert.deepEqual(expected, { a: 51, b: 56, d: 52, lines: 324, target: 57 });
  assert.deepEqual(
    readings.slice(1).map((x) => x.total - x.d),
    [0, 0, 0, 5, 3],
  );
  for (const patch of [{ value: 51 }, { revision: "other" }]) {
    const docs = db
      .all()
      .map((d) =>
        d.key === "measurement:rfq-d"
          ? { ...d, data: { ...d.data, ...patch } }
          : d,
      );
    assert.ok(health(docs).errors.length);
  }
});
test("Feature branch denies direct production release calls. SVG line endings compare without ignoring byte changes", async (t) => {
  const db = fixture();
  t.after(() => db.close());
  await assert.rejects(
    push(process.cwd(), production, "a".repeat(40)),
    /disabled/,
  );
  await assert.rejects(
    publishAction(db, { op: "reviewLive" }, false),
    /original Windows Studio profile|disabled/i,
  );
  await assert.rejects(
    publishAction(
      db,
      {
        op: "goLive",
        fingerprint: "a".repeat(64),
        request: randomUUID(),
        confirmed: true,
      },
      false,
    ),
    /disabled|original Windows Studio profile/i,
  );
  const digest = store(db.dir, Buffer.from("abc\n"));
  assert.ok(samePublicFile(db, "file.svg", Buffer.from("abc\r\n"), digest));
  assert.ok(!samePublicFile(db, "file.svg", Buffer.from("abcd\r\n"), digest));
  assert.ok(!samePublicFile(db, "file.pdf", Buffer.from("abc\r\n"), digest));
});
test("Stale literals block a changed approved claim until the dependent text is resolved", (t) => {
  const db = fixture();
  t.after(() => db.close());
  function approve(key: string, patch: Record<string, unknown>) {
    const d = db.get(key);
    db.save([{ ...d, base: d.rev, data: { ...d.data, ...patch } }]);
    db.transition(key, d.rev + 1, "review");
    db.transition(key, d.rev + 1, "approved", true);
  }
  approve("knowledge:drone", { answer: "8/10 indoor landings." });
  approve("measurement:drone-landings", { denominator: 12, sampleSize: 12 });
  assert.throws(() => compose(db), /previous wording/);
  assert.match(diff(db).errors.join(" "), /knowledge:drone/);
  approve("knowledge:drone", { answer: "{{drone-landings}} indoor landings." });
  assert.match(ask(compose(db).records, "Drone")[0].answer, /8\/12/);
});
