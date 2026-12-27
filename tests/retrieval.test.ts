import test from "node:test";
import assert from "node:assert/strict";
import records from "../src/data/answers.json";
import { lookup } from "../src/lib/search";
const questions: [string, string[]][] = [
  [
    "Which projects demonstrate robotics experience?",
    ["city", "panda", "drone", "goalie"],
  ],
  ["Where has Gourishankar used C++?", ["panda", "work"]],
  ["Which projects use ROS 2?", ["city", "panda"]],
  ["Which projects involved real hardware?", ["drone", "goalie"]],
  ["What research did he conduct at ASU?", ["star"]],
  ["What was his contribution to the NASA project?", ["star"]],
  ["What was his experience at Tata Advanced Systems?", ["work"]],
  ["Show me his AI projects.", ["owner", "ada", "forecast"]],
  ["Show me a robotics demonstration.", ["city", "panda"]],
  ["Show me the OwnerPilot evaluation results.", ["owner"]],
  ["Download his robotics resume.", ["resume-robotics"]],
  ["How can I contact him?", ["contact"]],
  ["What ran on hardware?", ["drone", "goalie"]],
  ["real world tests", ["drone", "goalie"]],
  ["where did he use cpp", ["panda", "work"]],
  ["how many landings within 5 cm?", ["drone"]],
  ["8.17 ms", ["star"]],
  ["0.582 mm", ["panda"]],
  ["59.4%", ["forecast"]],
  ["92% mAP", ["goalie"]],
  ["ROS2", ["city", "panda"]],
  ["robot operating system", ["city", "panda"]],
  ["Show me a CV", ["resume-ai", "resume-robotics"]],
  ["What is NASA's budget?", []],
  ["Did the goalie block 92%?", ["goalie"]],
  ["AI salary", []],
  ["where does he live", []],
  ["What is my IP?", []],
  ["What is the price of Tesla stock?", []],
  ["Which projects are classified?", []],
];
for (const [q, ids] of questions)
  test("Evidence · " + q, () => {
    const results = lookup(q, records);
    assert.deepEqual(results.map((a) => a.id).sort(), ids.sort());
    for (const a of results)
      assert(a.source.startsWith("/") && a.answer.length > 30);
  });
