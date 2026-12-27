import { test } from "node:test";
import assert from "node:assert/strict";
import { getAllProjects as baseline } from "../src/lib/projects";
import { getAllProjects } from "../src/approved/related";
import { resumes } from "../src/data/resumes";
import { education } from "../src/data/education";
import { experiences } from "../src/data/experience";
import { publications } from "../src/data/publications";
import { achievements } from "../src/data/achievements";
import { skillCategories } from "../src/data/skills";
import { readFileSync } from "node:fs";
test("Frozen Phase 2 evidence agrees with approved JSON readers", () => {
  assert.deepEqual(getAllProjects(), baseline());
  for (const [key, rows] of Object.entries({
    resumes,
    education,
    experiences,
    publications,
    achievements,
    skillCategories,
  }))
    assert.deepEqual(
      JSON.parse(readFileSync("src/snapshot/" + key + ".json", "utf8")),
      rows,
    );
});
