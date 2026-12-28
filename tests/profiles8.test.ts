import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store } from "../studio/db";
import { compose } from "../studio/project";
import { newProject } from "../studio/engineering";
import { ask } from "../studio/assistant";
import { highlight, projectProof, type ProjectProof } from "../src/lib/facets";
import type { Demo } from "../src/labs/catalog";
export const ninth = {
  id: "sample-altitude",
  title: "Sample altitude",
  category: "Software",
  year: 2026,
  tech: ["TypeScript"],
  summary: "Offline software example",
  contribution: "I implemented a synthetic test.",
  architecture: "Script",
  method: "Offline",
  results: "Software only",
  lessons: "No flight",
  source: "",
  template: "autonomous-drone-navigation",
  description: "Software test",
};
test("Reusing a simulation does not inherit a hardware alias, link or result", (t) => {
  const db = new Store(mkdtempSync(join(tmpdir(), "profile8-")));
  t.after(() => db.close());
  db.initialize("");
  newProject(db, ninth);
  const role = db.get("role:robotics");
  db.save([
    {
      ...role,
      base: role.rev,
      data: {
        ...role.data,
        projects: [ninth.id, "mission-x-citycar", "vision-guided-diff-physics"],
      },
    },
  ]);
  const { records } = compose(db, "draft"),
    demo = (records.catalog as Record<string, Demo>)[ninth.id];
  const proof = projectProof(
    ninth.id,
    demo,
    records.evidence as Record<string, ProjectProof>,
  );
  const text = highlight(ninth.id, demo, proof);
  assert.equal(text.link, "#results");
  assert.equal(text.outcome, ninth.results);
  assert.doesNotMatch(
    JSON.stringify([text, proof, demo]),
    /8\/10|Hardware trials?|Eight of ten/i,
  );
  assert.match(JSON.stringify(ask(records, ninth.title)), /sample-altitude/);
  assert.doesNotMatch(
    JSON.stringify(ask(records, "Show hardware trials")),
    /sample-altitude/,
  );
  assert.equal((records.searchIndex as unknown[]).length, 9);
  assert.equal((compose(db).records.projects as unknown[]).length, 8);
});
