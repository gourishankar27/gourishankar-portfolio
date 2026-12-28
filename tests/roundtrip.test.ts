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
test("Legacy content survives the scoped star summary and IEEE metadata corrections", () => {
  const old = baseline(),
    current = getAllProjects();
  const id = "event-based-star-tracking";
  const revised = current.find((p) => p.id === id)!.summary;
  assert.match(
    revised,
    /372 batches.*8\.47 to 8\.17 ms.*reference orientation/,
  );
  assert.deepEqual(
    current,
    old.map((p) =>
      p.id === id
        ? { ...p, summary: revised }
        : p.id === "vision-guided-diff-physics"
          ? {
              ...p,
              links: [
                ...(p.links ?? []),
                {
                  label: "Execution validation",
                  type: "docs",
                  href: "https://github.com/gourishankar27/Vision-Guided-Robotic-Manipulation/blob/b033f38f7d9c4807ef5e04135ef766156a2598e1/docs/PHASE3_VALIDATION.md",
                },
              ],
            }
          : p,
    ),
  );
  const updated = JSON.parse(
    readFileSync("src/snapshot/publications.json", "utf8"),
  );
  assert.equal(updated.length, publications.length);
  for (const [i, row] of publications.entries())
    for (const k of ["id", "title", "year", "abstract", "type"] as const)
      assert.equal(updated[i][k], row[k]);
  for (const [key, rows] of Object.entries({
    resumes,
    education,
    experiences,
    achievements,
    skillCategories,
  }))
    assert.deepEqual(
      JSON.parse(readFileSync("src/snapshot/" + key + ".json", "utf8")),
      rows,
    );
});
