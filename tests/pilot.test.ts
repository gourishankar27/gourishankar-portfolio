import { test } from "node:test";
import assert from "node:assert/strict";
import { challenges, encode, restore } from "../src/labs/challenges";
import { block, plan } from "../src/labs/models";
test("City pilot measures the real detour and isolates the start", () => {
  const initial = challenges.city.start,
    after = block(initial);
  assert.equal(plan(initial.walls).seen.size, 29);
  assert.equal(plan(after.walls).seen.size, 37);
  assert.equal(plan(after.walls).route.length, 19);
  assert(challenges.city.evaluate(after).success);
  assert.match(
    challenges.city.evaluate({ ...after, walls: [71, 84, 86, 99] }).feedback,
    /disconnected/,
  );
  assert.deepEqual(
    plan(restore("city", encode("city", after, true)).s.walls).route,
    plan(after.walls).route,
  );
  for (const s of [
    "2.detour.c.1",
    "1.detour.c.1.2",
    "1.detour.c.b-b",
    "1.detour.c.2d",
    "1.detour.c.q",
    "1.detour.c.100",
    "1.detour.c.<script>",
  ])
    assert(restore("city", s).invalid);
});
