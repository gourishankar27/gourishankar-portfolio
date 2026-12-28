import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Store } from "../studio/db";
import { compose, emit } from "../studio/project";
import { graph } from "../studio/graph";
import { lookup, type Answer } from "@/lib/search";
test("Manipulation pilot: reference, private revision, cited answer, rollback and candidate", () => {
  const dir = mkdtempSync(join(tmpdir(), "gs-pilot-")),
    db = new Store(dir);
  db.initialize("");
  const d = db.get("measurement:flange-error");
  assert.equal(d.data.revision, "b033f38f7d9c4807ef5e04135ef766156a2598e1");
  assert(
    graph(db.all()).edges.some(
      (e) => e.target === d.key && e.source === "resume:robotics",
    ),
  );
  const before = compose(db);
  db.save([{ ...d, base: 1, data: { ...d.data, value: 0.819 } }]);
  const after = compose(db, "draft").records;
  assert.match(JSON.stringify(after.projects), /0.819 mm/);
  assert.match(
    lookup("Panda", after.answers as Answer[])[0].answer,
    /0.819 mm/,
  );
  assert.deepEqual(compose(db).records, before.records);
  assert.throws(() => db.transition(d.key, 2, "approved", true));
  db.transition(d.key, 2, "review");
  db.transition(d.key, 2, "approved", true);
  assert.deepEqual(compose(db).records, after);
  db.restore(d.key, 2, 1);
  db.transition(d.key, 3, "review");
  db.transition(d.key, 3, "approved", true);
  const candidate = compose(db);
  assert.deepEqual(candidate.records, before.records);
  const list = emit(db, join(dir, "candidate"), candidate);
  assert.equal(
    Object.keys(list).filter((k) => k.startsWith("public/")).length,
    88,
  );
  for (const key of [
    "projects",
    "catalog",
    "evidence",
    "home",
    "profile",
    "routes",
    "skillCategories",
    "education",
    "publications",
    "resumes",
    "achievements",
    "experiences",
  ])
    assert.deepEqual(
      candidate.records[key],
      JSON.parse(readFileSync("src/snapshot/" + key + ".json", "utf8")),
    );
  const answer = db.all().find((x) => x.kind === "knowledge")!;
  db.save([
    {
      ...answer,
      base: answer.rev,
      data: { ...answer.data, answer: "{{flange-error:number}} mm" },
    },
  ]);
  db.transition(answer.key, answer.rev + 1, "review");
  db.transition(answer.key, answer.rev + 1, "approved", true);
  db.transition(d.key, 3, "withdrawn");
  assert(
    !(compose(db).records.answers as Answer[]).some((x) => x.id === answer.id),
  );
  assert(!JSON.stringify(compose(db).records).includes("0.817"));
  db.close();
});
