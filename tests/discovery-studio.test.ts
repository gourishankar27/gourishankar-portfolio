import { test } from "node:test";
import assert from "node:assert/strict";
import { suggest } from "../studio/assistant";
import { contrast } from "../studio/quality";
test("Offline and controlled local suggestions, no remote model selection", async () => {
  const config = {
    model: "qwen3:4b",
    text: "I build robots.",
    task: "Improve writing",
  };
  await assert.rejects(
    suggest(config, async () => {
      throw Error("offline");
    }),
    /offline/,
  );
  await assert.rejects(suggest({ ...config, model: "cloud" }));
  const response =
    (text: string) => async (url: Parameters<typeof fetch>[0]) => {
      assert(String(url).startsWith("http://127.0.0.1:3315/"));
      return Response.json({
        models: [{ name: config.model, size: 2000000 }],
        response: JSON.stringify({ suggestion: text }),
      });
    };
  assert.equal(
    await suggest(config, response("I build robots.")),
    "I build robots.",
  );
  await assert.rejects(suggest(config, response("I build 47 robots.")));
  assert(contrast("#09151f", "#9de5d7") > 4.5);
  assert.equal(contrast("#aaaaaa", "#aaaaaa"), 1);
});
