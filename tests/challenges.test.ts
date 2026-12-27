import test from "node:test";
import assert from "node:assert/strict";
import { pose, forward } from "../src/labs/kinematics";
import {
  challenges,
  challengeFor,
  restore,
  encode,
} from "../src/labs/challenges";
import { initial, block, type Inputs, type Model } from "../src/labs/models";
const solutions: Inputs = {
  arm: { ...initial.arm, flip: true },
  city: block(initial.city),
  sphere: { ...initial.sphere, yaw: 0, fov: 65 },
  rfq: { ...initial.rfq, offer: 2, approved: true },
  drone: { ...initial.drone, progress: 1 },
  goalie: { ...initial.goalie, noise: 0, progress: 1 },
  forecast: { gate: 0 },
  memory: { choice: 1, saved: 1, ask: true, rev: 2 },
};
for (const key of Object.keys(solutions) as Model[])
  test("Reachable, validated challenge · " + key, () => {
    const c = challengeFor(key),
      s = solutions[key];
    assert(!c.evaluate(c.start).success);
    assert(c.evaluate(s).success);
    const exp = encode(key, s, true);
    const parsed = restore(key, exp);
    assert(!parsed.invalid && parsed.guided);
    assert.equal(encode(key, parsed.s, true), exp);
    assert(restore(key, exp + ".10000").invalid);
    assert(restore(key, exp.replace("1.", "9.")).invalid);
    assert(restore(key, "1." + c.id + ".e.-1e200").invalid);
  });
test("No approvals or memory leave the page", () => {
  assert.equal(encode("memory", solutions.memory, true), "1.revision.c");
  assert.equal(
    restore("rfq", encode("rfq", solutions.rfq, true)).s.approved,
    false,
  );
  assert(restore("rfq", "1.review.c.28.2.5").invalid);
  assert(restore("sphere", "1.window.c.12.3.65.2.0").invalid);
});
test("Opposite elbow and manual forward reach", () => {
  const a = pose(initial.arm),
    b = pose(solutions.arm);
  assert(Math.abs(a.x - b.x) > 10);
  assert(Math.abs(forward(b.shoulder, b.elbow).tipX - 159) < 1e-6);
  assert(!challenges.arm.evaluate({ ...solutions.arm, x: 270 }).success);
});
