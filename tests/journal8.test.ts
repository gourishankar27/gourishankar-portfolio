import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store } from "../studio/db";
import { compose } from "../studio/project";
import { health } from "../studio/quality";
import { recommended } from "../src/lib/journal";
test("Journal edits are versioned and project citations stay attached", (t) => {
  const db = new Store(mkdtempSync(join(tmpdir(), "journal8-")));
  t.after(() => db.close());
  db.initialize("");
  const home = db.get("home:home");
  db.save([
    {
      ...home,
      data: { ...home.data, journal: recommended.toReversed() },
      base: home.rev,
    },
    {
      kind: "article",
      id: "sample-note",
      base: 0,
      data: {
        title: "Sample",
        author: "QA",
        summary: "Trial",
        correctionNote: "Updated scope",
        body: "{{contact-slip}}",
        sources: ["/projects/vision-guided-diff-physics"],
        projectIds: ["vision-guided-diff-physics"],
        topics: [],
      },
    },
  ]);
  const draft = compose(db, "draft").records;
  assert.deepEqual(
    (draft.home as typeof home.data).journal,
    recommended.toReversed(),
  );
  assert.match(JSON.stringify(draft.published), /0\.582 mm/);
  assert.match(JSON.stringify(draft.published), /Updated scope/);
  assert.deepEqual(compose(db).records.published, []);
  assert.deepEqual(health(db.all()).errors, []);
  const bad = db.all();
  bad.find((d) => d.kind === "home")!.data.journal = [
    { project: "unknown", section: "results" },
  ];
  assert.match(health(bad).errors.join(), /Journal section/);
});
