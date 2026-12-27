import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  models,
  block,
  quote,
  remember,
  landing,
} from "../src/labs/models";
import { catalog } from "../src/labs/catalog";
import { validateLabs } from "../src/labs/validate";
import { getAllProjects } from "../src/lib/projects";
import answers from "../src/data/answers.json";
import { lookup } from "../src/lib/search";
import questions from "./questions.json";

test("Registry rejects missing, duplicate and permuted mappings", () => {
  const ids = getAllProjects().map((p) => p.id);
  validateLabs(ids.reverse());
  assert.throws(() => validateLabs(ids.slice(1)));
  assert.throws(() => validateLabs([...ids, ids[0]]));
  const [a, b] = Object.keys(catalog) as (keyof typeof catalog)[];
  assert.throws(() => validateLabs(ids, { ...catalog, [a]: catalog[b] }));
  assert.throws(() =>
    validateLabs(ids, { ...catalog, [a]: catalog[b], [b]: catalog[a] }),
  );
});
test("Reference regression · sphere", () => {
  const s = { ...initial.sphere };
  assert.equal(models.sphere(s).n, 20);
  s.fov = 65;
  assert.equal(models.sphere(s).n, 72);
});
test("Reference regression · rfq", () => {
  let s = { ...initial.rfq };
  for (const i of [1, 0]) {
    s = quote(s, { offer: i });
    s = quote(s, { approved: true });
    assert(!models.rfq(s).valid && !s.approved);
  }
  s = quote(s, { offer: 2 });
  assert.equal(models.rfq(s).amount, 272);
  s = quote(s, { approved: true });
  assert(s.approved);
  s = quote(s, { qty: 5 });
  assert(!s.approved);
  assert.equal(models.rfq(s).amount, 340);
});
test("Reference regression · arm", () => {
  const s = { ...initial.arm };
  const before = models.arm(s);
  s.flip = true;
  const after = models.arm(s);
  assert(before.note !== after.note);
  for (const r of [before, after]) {
    assert(
      Math.abs(r.E - 215 - s.x) < 1e-7 && Math.abs(r.F - 283 + s.y) < 1e-7,
    );
  }
  assert(models.arm({ ...s, x: 270, y: 32 }).miss > 38);
});
test("Reference regression · memory", () => {
  let s = { ...initial.memory };
  s = remember(s, "save");
  s = remember(s, 2);
  s = remember(s, "ask");
  assert.equal(models.memory(s).saved, "Python");
  s = remember(s, "save");
  assert.equal(models.memory(s).saved, "MATLAB");
  s = remember(s, "forget");
  assert.equal(models.memory(s).saved, "No preference");
});
test("Reference regression · city", () => {
  let s = { ...initial.city };
  assert.equal(models.city(s).route.length - 1, 16);
  s = block(s);
  assert.equal(models.city(s).route.length - 1, 18);
  for (const i of models.city(s).route) assert(!s.walls.includes(i));
  s.walls = [84, 86, 71, 99];
  assert.equal(models.city(s).route.length, 0);
  s.walls = [];
  assert.equal(models.city(s).route.length - 1, 16);
});
test("Reference regression · drone", () => {
  const s = { ...initial.drone };
  assert(
    models.drone(s).final < 0.05 && models.drone({ ...s, k: 6 }).final > 0.05,
  );
  assert.equal(landing(s).at(-1)?.t, 8);
});
test("Reference regression · goalie", () => {
  const s = { ...initial.goalie };
  assert(
    models.goalie(s).err > 33 && models.goalie({ ...s, noise: 0 }).err < 1e-6,
  );
});
test("Reference regression · forecast", () => {
  const s = { ...initial.forecast };
  assert.equal(models.forecast(s).n, 5);
  assert.equal(models.forecast({ ...s, gate: 80 }).n, 4);
});

for (const [q, ids] of [
  ...questions,
  ["softnautics", ["internship"]],
  ["Who built a health monitor?", ["work"]],
  ["Tata salary history", []],
  ["private key", []],
  ["Did Panda succeed in simulation?", ["panda"]],
  ["How did you measure RFQs?", ["owner"]],
] as [string, string[]][]) {
  test("Local search · " + q, () => {
    const got = lookup(q, answers).map((a) => a.id);
    assert(
      ids.length ? ids.every((id) => got.includes(id)) : got.length === 0,
      JSON.stringify(got),
    );
  });
}
