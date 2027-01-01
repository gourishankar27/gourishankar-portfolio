import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import {
  permissions,
  voiceState,
  answer,
  lesson,
  spanStart,
  spanEnd,
  recovery,
} from "../src/components/projects/ada/demo";
import garden from "../src/components/projects/ada/garden.json";
import allowed from "../studio/publish/allow.json";

test("ADA permissions, pauses, source spans and replay counts", () => {
  assert.equal(permissions("Normal").write, true);
  assert.equal(permissions("Private").read, true);
  assert.equal(permissions("Private").write, false);
  assert.equal(permissions("Incognito").read, false);
  assert.equal(permissions("Incognito").write, false);
  assert.equal(voiceState(4, false), "Listening");
  assert.equal(voiceState(5, false), "Ready to review");
  assert.equal(voiceState(15, true), "Listening");
  assert.equal(lesson.slice(spanStart, spanEnd), answer);
  assert.deepEqual(
    recovery.map((r) => [r.calls, r.replies]),
    [
      [0, 0],
      [1, 0],
      [2, 1],
      [2, 1],
    ],
  );
});

test("Six ADA replays contain only the quoted fixture fields and permitted citations", () => {
  assert.equal(garden.length, 2);
  for (const item of garden) {
    assert.equal(item.runs.length, 3);
    assert.deepEqual(
      item.runs.map((r) => [r.memory, r.documents]),
      [
        [true, true],
        [true, false],
        [false, false],
      ],
    );
    for (const run of item.runs) {
      assert.deepEqual(Object.keys(run).sort(), [
        "answer",
        "documents",
        "memory",
        "sources",
      ]);
      assert.deepEqual(
        run.sources.map((s) => s.label),
        run.documents ? ["M1", "D1"] : run.memory ? ["M1"] : [],
      );
      assert.deepEqual(
        Array.from(run.answer.matchAll(/\[(\w+)\]/g), (m) => m[1]),
        run.sources.map((s) => s.label),
      );
      for (const ref of run.sources) {
        assert.deepEqual(Object.keys(ref).sort(), [
          "end",
          "label",
          "quote",
          "start",
        ]);
        assert.equal(ref.quote.length, ref.end - ref.start);
      }
    }
  }
});

test("Studio includes every ADA source asset and no raw captures or credentials", () => {
  const dir = "src/components/projects/ada";
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => (f.parentPath + "/" + f.name).replaceAll("\\", "/"));
  for (const f of files) {
    assert.match(f, /\.(webp|mp4|tsx?|css|json)$/);
    assert.ok(allowed.includes(f), f);
    assert.ok(existsSync(f));
  }
  assert.equal(files.filter((f) => f.endsWith(".webp")).length, 39);
  assert.equal(files.filter((f) => f.endsWith(".mp4")).length, 1);
});
