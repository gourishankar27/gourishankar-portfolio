import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { filters, matches } from "../src/lib/filter";
import { lookup } from "../src/lib/search";
import { normalizeTechnology } from "../src/lib/technology";
import answers from "../src/data/answers.json";
import { demoFor } from "../src/labs/catalog";
import { getAllProjects } from "../src/approved/related";
import { citation } from "../src/lib/citation";
import { publications } from "../src/approved/publications";
import { Store } from "../studio/db";
import { snapshot, simulation } from "../studio/publish/package";
import { proposePhase6 } from "../studio/phase6";
test("Local release records describe the configured candidate listener", () => {
  assert.equal(
    simulation("local").host,
    "localhost:" + (process.env.CANDIDATE_PORT || 3402),
  );
});
const projects = getAllProjects().map((p) => ({
  ...p,
  group: demoFor(p.id).cat,
  alias: demoFor(p.id).skills.join(" "),
}));
const found = (text: string) =>
  projects
    .filter((p) => matches(p, filters(new URLSearchParams(text))))
    .map((p) => demoFor(p.id).model)
    .sort();
test("Technology aliases, evidence filters and resume intents", () => {
  for (const term of ["ROS 2", "ROS2", "ROS-2", "Gazebo"]) {
    for (const key of ["q", "tech"])
      assert.deepEqual(found(new URLSearchParams({ [key]: term }).toString()), [
        "arm",
        "city",
      ]);
    assert.deepEqual(
      lookup(term, answers)
        .map((a) => a.id)
        .sort(),
      ["city", "panda"],
    );
  }
  for (const term of ["C++", "cpp", "MoveIt 2", "MoveIt2"])
    assert(found(new URLSearchParams({ q: term }).toString()).includes("arm"));
  assert.equal(normalizeTechnology("C++ A*"), "c++ a*");
  assert.deepEqual(found("q=A*"), ["city"]);
  assert.equal(lookup("A*", answers)[0].id, "city");
  assert.deepEqual(found("evidence=hardware-trials"), ["drone"]);
  assert.deepEqual(
    lookup("hardware", answers).map((a) => a.id),
    ["drone", "goalie"],
  );
  for (const role of ["ai", "robotics"])
    assert.equal(lookup(role + " résumé", answers)[0].id, "resume-" + role);
});
test("Arm measurements point to the experiment reporting each quantity", () => {
  const arm = projects.find((p) => p.id === "vision-guided-diff-physics")!;
  for (const [q, section, value] of [
    ["0.817 mm", "execution", "0.817"],
    ["0.582 mm", "controllability", "0.582"],
    ["2.834 mm", "identification", "2.834"],
    ["stopping forecast", "identification", "2.834"],
  ]) {
    assert.equal(
      lookup(q, answers)[0].source,
      "/projects/" + arm.id + "#" + section,
    );
    assert(
      JSON.stringify(arm.sections?.find((s) => s.id === section))?.includes(
        value,
      ),
    );
  }
});
test("Publisher order and scope survive the Studio adapter", () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "gs6-")));
  try {
    db.initialize("");
    const s = snapshot(db),
      pub = publications[0];
    assert.deepEqual(s.data.records.publications, publications);
    const { names, bibtex, doi } = citation(pub);
    assert.equal(doi, "10.1109/PuneCon52575.2021.9686521");
    assert.deepEqual(
      names.map((x) => x.split(" ").at(-1)),
      ["Bansode", "Jha", "Hasabnis", "Nayak", "Pagare"],
    );
    assert(!bibtex.includes("Others"));
    assert(bibtex.includes("pages={1--7}"));
    assert.deepEqual(
      s.data.records.evidence,
      JSON.parse(readFileSync("src/snapshot/evidence.json", "utf8")),
    );
    for (const p of projects) {
      const proof = db.get("evidence:" + p.id).data;
      assert(proof.scope && proof.headline && proof.evaluation);
      assert(p.sections?.some((section) => section.id === proof.source));
      if (proof.reference)
        assert(p.links?.some((l) => l.href === proof.reference));
    }
    const d = db.get("evidence:mission-x-citycar");
    db.save([
      {
        ...d,
        base: d.rev,
        data: { ...d.data, headline: "PRIVATE_SAMPLE_MARKER" },
      },
    ]);
    assert.equal(proposePhase6(db).count, 0);
    assert.equal(snapshot(db).revision, s.revision);
  } finally {
    db.close();
  }
});
