import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Store } from "../studio/db";
import { compose } from "../studio/project";
import { upload } from "../studio/files";
import { create } from "../studio/create";
import { blob } from "../studio/paths";
import sharp from "sharp";
test("Private articles, stripped images, deduplication and reviewed blocks", async () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "gs-writing-")));
  db.initialize("");
  const original = await sharp({
    create: { width: 40, height: 50, channels: 3, background: "red" },
  })
    .withMetadata()
    .png()
    .toBuffer();
  const d = await upload(db, "fixture.png", original, "Photo");
  assert(!(await sharp(blob(db.dir, d.data.webHash)).metadata()).exif);
  await assert.rejects(upload(db, "duplicate.png", original, "Photo"));
  await assert.rejects(
    upload(db, "script.svg", Buffer.from("<svg/>"), "Photo"),
  );
  assert(!compose(db).assets.has(String(d.data.path)));
  const project = "mission-x-citycar";
  create(db, {
    kind: "preset",
    id: "detour",
    data: {
      name: "Road closure",
      description: "Close one road",
      project,
      parameters: { walls: [89] },
      guided: false,
    },
  });
  create(db, {
    kind: "article",
    id: "teaching-note",
    data: {
      title: "Teaching note",
      author: "Test",
      projectIds: [project],
      topics: ["A*"],
      summary: "Synthetic",
      body: "## Method\n\n$1+1$\n\n~~~js\nconst value=1\n~~~",
      preset: "detour",
      sources: ["/projects/" + project],
    },
  });
  assert(!JSON.stringify(compose(db).records).includes("teaching-note"));
  const preview = compose(db, "draft");
  assert(JSON.stringify(preview.records).includes("teaching-note"));
  for (const key of ["article:teaching-note", "preset:detour"]) {
    db.transition(key, 1, "review");
    db.transition(key, 1, "approved", true);
  }
  assert.equal((compose(db).records.published as unknown[]).length, 1);
  db.close();
});
