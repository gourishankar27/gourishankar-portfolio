import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store } from "../studio/db";
import { counts } from "../studio/import";
import { graph } from "../studio/graph";
import { child } from "../studio/paths";
export function fixture() {
  const db = new Store(mkdtempSync(join(tmpdir(), "gs-test-")));
  db.initialize("");
  return db;
}
test("Studio imports once, uses FK integrity and rolls back failed batches", () => {
  const db = fixture(),
    docs = db.all();
  assert.equal(counts(docs).project, 8);
  assert.equal(counts(docs).resume, 2);
  assert.deepEqual(graph(docs).missing, []);
  const d = db.get("home:home");
  assert.throws(() =>
    db.save([
      { ...d, base: 1 },
      { ...d, base: 1 },
    ]),
  );
  assert.equal(db.get(d.key).rev, 1);
  db.save([{ ...d, base: 1, data: { ...d.data, intro: "Disposable edit" } }]);
  assert.throws(() => db.save([{ ...d, base: 1 }]));
  db.initialize("");
  assert.equal(db.get(d.key).rev, 2);
  assert.equal(db.check(), docs.length);
  db.close();
  const reopened = new Store(db.dir);
  assert.equal(reopened.get(d.key).data.intro, "Disposable edit");
  reopened.close();
  assert.throws(() => child(db.dir, "../outside"));
});
