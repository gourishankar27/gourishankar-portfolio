import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Store } from "../studio/db";
import {
  newProject,
  experiment,
  derivative,
  preset,
} from "../studio/engineering";
import { compose } from "../studio/project";
import { upload } from "../studio/files";
import { restore } from "@/labs/challenges";
import { initial, block, plan } from "@/labs/models";
test("Eight templates, saved road closure, new project, bounds and dataset mapping", async () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "gs-lab-")));
  db.initialize("");
  const docs = db.all();
  for (const p of docs.filter((x) => x.kind === "project"))
    assert(experiment(docs, p.id).result.success);
  const project = "mission-x-citycar";
  const token = preset(docs, {
    project,
    parameters: { walls: block(initial.city).walls },
    guided: true,
  });
  const reopened = restore("city", token);
  assert.equal(plan(reopened.s.walls).route.length, 19);
  const item = newProject(db, {
    id: "disposable-test",
    title: "Disposable test",
    category: "Robotics",
    year: 2026,
    summary: "Synthetic local case",
    tech: ["A*"],
    contribution: "Test",
    architecture: "Grid",
    method: "Close street",
    results: "Educational only",
    lessons: "Local only",
    source: "",
    template: project,
    description: "Test only",
  });
  assert(experiment(db.all(), item.id).result.success);
  assert.equal((compose(db, "draft").records.projects as unknown[]).length, 9);
  assert.equal((compose(db).records.projects as unknown[]).length, 8);
  const bad = docs.find((x) => x.key === "challenge:" + project)!;
  bad.data.target = 500;
  assert.throws(() => experiment(docs, project));
  const m = await upload(
    db,
    "series.csv",
    Buffer.from("time,error\n0,1\n1,2\n2,\n3,5"),
    "Raw dataset",
  );
  const mapping = {
    project,
    asset: m.id,
    x: "time",
    y: "error",
    chart: "Line",
    timestamp: true,
    limit: 2,
    missing: "Skip",
  };
  assert.deepEqual(derivative(db, db.all(), mapping).points, [
    [0, 1],
    [3, 5],
  ]);
  assert.throws(() =>
    derivative(db, db.all(), { ...mapping, missing: "Reject" }),
  );
  db.close();
});
