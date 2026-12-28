import { test } from "node:test";
import assert from "node:assert/strict";
import {
  forward,
  inverse,
  examples,
  commandFrom,
  lesson,
  type Command,
} from "../src/lib/mecanum";
test("Mecanum signed rad/s, ordering, yaw, zero and reverse", () => {
  for (const [input, expected] of [
    [examples.left, [-6, 6, 6, -6]],
    [examples.diagonal, [0, 12, 12, 0]],
    [examples.forward, [6, 6, 6, 6]],
    [examples.spin, [-4, 4, -4, 4]],
    [
      [0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [-0.3, 0, 0],
      [-6, -6, -6, -6],
    ],
  ] as [Command, number[]][]) {
    assert.deepEqual(
      inverse(input, "manual").speeds.map((n) => +n.toFixed(3)),
      expected,
    );
  }
  assert.deepEqual(inverse(examples.left, "follower").speeds, [0, 0, 0, 0]);
  assert.deepEqual(
    inverse(examples.diagonal, "follower").speeds,
    inverse(examples.forward, "manual").speeds,
  );
  assert.match(lesson(0.3, 0.3, 0, true)[0], /sideways/);
});
test("All 36,162 input and mode combinations round trip to the applied command", () => {
  let count = 0;
  for (const mode of ["manual", "follower"] as const)
    for (let i = -10; i <= 10; i++)
      for (let j = -10; j <= 10; j++)
        for (let k = -20; k <= 20; k++) {
          const input: Command = [i / 20, j / 20, k / 20];
          const { speeds, applied } = inverse(input, mode),
            expected = [i / 20, mode === "manual" ? j / 20 : 0, k / 20];
          assert.deepEqual(applied, expected);
          assert(speeds.every((n) => Math.abs(n) <= 25 + 1e-10));
          forward(speeds).forEach((n, h) =>
            assert(Math.abs(n - expected[h]) < 1e-12),
          );
          count++;
        }
  assert.equal(count, 36162);
});
test("Unknown or ambiguous shared commands safely default", () => {
  assert.deepEqual(
    commandFrom("?example=constructor&mode=bypass"),
    commandFrom(""),
  );
  assert.deepEqual(
    commandFrom("?example=spin&example=forward&mode=follower&mode=manual"),
    commandFrom(""),
  );
  assert.deepEqual(commandFrom("?example=spin&mode=follower"), {
    values: examples.spin,
    mode: "follower",
  });
});
