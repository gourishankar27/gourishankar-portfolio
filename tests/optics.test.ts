import test from "node:test";
import assert from "node:assert/strict";
import { observation } from "../src/labs/optics";
import { challenges } from "../src/labs/challenges";
test("A central synthetic ray and an achievable observation window", () => {
  const c = challenges.sphere;
  assert(!c.evaluate(c.start).success);
  assert(c.evaluate({ ...c.start, yaw: 0, fov: 65 }).success);
  assert.equal(observation(0).spread, 0);
  const sample = observation(30);
  assert(sample.center < 0 && Math.abs(sample.extrapolated) < 0.002);
  assert(observation(60).spread > sample.spread);
});
