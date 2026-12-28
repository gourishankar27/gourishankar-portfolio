import { test } from "node:test";
import assert from "node:assert/strict";
import { Store } from "../studio/db";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { state } from "../studio/server";
import { decide } from "../studio/advisories";
import { snapshot } from "../studio/publish/package";
import { proposePhase8 } from "../studio/phase8";
test("Local queue requires a decision reason, rejects stale work and reopens changed material", (t) => {
  const db = new Store(mkdtempSync(join(tmpdir(), "queue8-")));
  t.after(() => db.close());
  db.initialize("");
  const before = snapshot(db).revision;
  const { queue, profile, canPublish } = state(db, 3801);
  assert.equal(profile, "Review only");
  assert(!canPublish);
  const { id, token, key } = queue.find(
    (x) => x.note === "Review the source date",
  )!;
  const value = {
    id,
    token,
    status: "Unknown",
    reason: "Publication date unavailable",
  };
  assert.throws(() => decide(db, { ...value, reason: "" }));
  assert.throws(() => decide(db, { ...value, status: "Resolved" }));
  decide(db, value);
  assert.equal(
    state(db, 3801).queue.find((x) => x.id === id)?.decision?.status,
    "Unknown",
  );
  const d = db.get(key);
  assert.equal(d.data.date, "");
  db.save([
    { ...d, base: d.rev, data: { ...d.data, method: "Other description" } },
  ]);
  assert.throws(() => decide(db, value), /changed/);
  const reopened = state(db, 3801).queue.find((x) => x.id === id)!;
  assert(!reopened.decision && reopened.previous);
  assert.equal(snapshot(db).revision, before);
});
test("Phase 8 draft evidence stages once and the baseline remains approved-only", (t) => {
  const db = new Store(mkdtempSync(join(tmpdir(), "evidence8-")));
  t.after(() => db.close());
  db.initialize("");
  const before = snapshot(db).revision;
  assert.equal(proposePhase8(db, true).count, 4);
  assert.equal(proposePhase8(db, true).count, 0);
  assert.equal(snapshot(db).revision, before);
  assert.equal(db.get("measurement:weekly-regime").data.value, 59.4);
  assert.equal(db.get("measurement:weekly-baseline").data.value, 57.9);
  assert.equal(db.get("measurement:assistant-host").data.value, 336);
  assert.equal(db.get("measurement:goalie-map").data.value, 92);
  assert(!db.get("measurement:assistant-host").approved);
});
