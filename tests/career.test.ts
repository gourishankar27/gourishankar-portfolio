import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Store } from "../studio/db";
import { compose } from "../studio/project";
import { upload } from "../studio/files";
import { PDFDocument } from "pdf-lib";
import { clean } from "../studio/model";
test("Home, chronological checks and independent PDF replacement and recovery", async () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "gs-resume-")));
  db.initialize("");
  const before = compose(db),
    h = db.get("home:home");
  db.save([
    {
      ...h,
      base: 1,
      data: {
        ...h.data,
        intro: "Test",
        featured: [...(h.data.featured as string[])].reverse(),
        mobile: { x: 20, y: 30, zoom: 125 },
      },
    },
  ]);
  assert.notDeepEqual(compose(db, "draft").records.home, before.records.home);
  assert.deepEqual(compose(db).records.home, before.records.home);
  db.restore(h.key, 2, 1);
  assert.deepEqual(compose(db, "draft").records.home, before.records.home);
  assert.throws(() =>
    clean({
      kind: "experience",
      id: "new-job",
      data: { role: "A", company: "B", period: "2026 – 2024" },
    }),
  );
  await assert.rejects(
    upload(db, "../resume.pdf", Buffer.from("%PDF-fake"), "Resume PDF"),
  );
  await assert.rejects(
    upload(db, "resume.pdf", Buffer.from("%PDF-fake"), "Resume PDF"),
  );
  const pdf = await PDFDocument.create();
  pdf.addPage().drawText("Disposable PDF");
  const bytes = Buffer.from(await pdf.save()),
    m = await upload(db, "resume.pdf", bytes, "Resume PDF");
  const ai = db.get("resume:ai"),
    robot = db.get("resume:robotics");
  db.save([{ ...ai, base: 1, data: { ...ai.data, asset: m.id } }]);
  const after = compose(db, "draft");
  assert.equal(after.assets.get(String(ai.data.pdfPath)), m.data.webHash);
  assert.equal(
    after.assets.get(String(robot.data.pdfPath)),
    before.assets.get(String(robot.data.pdfPath)),
  );
  assert.deepEqual(compose(db).assets, before.assets);
  db.transition(m.key, 1, "review");
  assert.throws(
    () => db.transition(m.key, 1, "approved", true),
    /distribution/,
  );
  db.save([{ ...m, base: 1, data: { ...m.data, distribution: true } }]);
  for (const key of [m.key, ai.key]) {
    db.transition(key, 2, "review");
    db.transition(key, 2, "approved", true);
  }
  const approved = compose(db);
  assert.deepEqual(approved.assets, after.assets);
  assert(!approved.assets.has(String(m.data.path)));
  db.restore(ai.key, 2, 1);
  assert.deepEqual(compose(db).assets, approved.assets);
  db.transition(ai.key, 3, "review");
  db.transition(ai.key, 3, "approved", true);
  assert.deepEqual(compose(db).assets, before.assets);
  assert.deepEqual(compose(db, "draft").assets, before.assets);
  db.close();
});
