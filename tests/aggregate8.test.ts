import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store } from "../studio/db";
import { compose } from "../studio/project";
import { csv, summarize, evaluation, type Evaluation } from "../src/lib/rfq";
test("Five rows only, rights-gated generated CSV and an independent withdrawal", (t) => {
  const db = new Store(mkdtempSync(join(tmpdir(), "groups8-")));
  t.after(() => db.close());
  db.initialize("");
  const key = "story:investigation",
    exported = () =>
      csv(
        (
          compose(db).records.stories as {
            id: string;
            evaluation: Evaluation;
          }[]
        ).find((x) => x.id === "investigation")!.evaluation,
      );
  const edit = (patch: object) => {
    const d = db.get(key);
    const r = db.save([
      {
        ...d,
        base: d.rev,
        data: { ...d.data, evaluation: { ...evaluation, ...patch } },
      },
    ]);
    db.transition(key, r.rev, "review");
    return () => db.transition(key, r.rev, "approved", true);
  };
  assert.equal(exported(), null);
  for (const rows of [
    evaluation.rows.slice(1),
    evaluation.rows.with(0, evaluation.rows[1]),
    ...[
      { a: 13 },
      { d: -1 },
      { total: 13 },
      { b: 3.4 },
      { name: "unexpected" },
      { b: undefined },
    ].map((p) =>
      evaluation.rows.with(1, {
        ...evaluation.rows[1],
        ...p,
      } as Evaluation["rows"][number]),
    ),
  ])
    assert.throws(() => edit({ rows }));
  assert.throws(
    edit({ rows: evaluation.rows.with(0, { ...evaluation.rows[0], a: 11 }) }),
    /Reconcile/,
  );
  assert.throws(edit({ download: "verified" }), /permission/);
  const approve = edit({
    download: "verified",
    permission: "https://test.invalid/synthetic-rights",
  });
  assert.equal(exported(), null);
  approve();
  const text = exported()!;
  assert.match(text, /8,12,7,11,7,96/);
  assert.equal(text.trim().split("\r\n").length, 6);
  assert.equal(summarize(evaluation).overall.total, 60);
  edit({ download: "withdrawn" })();
  assert.equal(exported(), null);
  assert.doesNotMatch(JSON.stringify(compose(db).records), /synthetic-rights/);
});
