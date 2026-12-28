import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store } from "../studio/db";
import { brief, library, publicLinks } from "../studio/brief";
import { snapshot } from "../studio/publish/package";
test("Two offline application briefs use only published evidence and preserve the export", (t) => {
  const db = new Store(mkdtempSync(join(tmpdir(), "brief8-")));
  t.after(() => db.close());
  db.initialize("");
  const before = snapshot(db).revision,
    docs = db.all("approved"),
    items = library(docs);
  assert.equal(items.length, 8);
  const robotics = brief(
    "ROS2 command architecture\nMeasured Mission-X localization error\nGazebo contact\nFlight testing",
    items,
  );
  assert.equal(robotics.needs[1].gap, "No verified result");
  assert.deepEqual(robotics.ids, [
    "mission-x-citycar",
    "vision-guided-diff-physics",
    "autonomous-drone-navigation",
  ]);
  const ai = brief("Evaluation of RFQs\nFastAPI\nUnlistedVendor", items);
  assert.equal(ai.role, "ai");
  assert.equal(ai.needs.at(-1)?.gap, "No verified result");
  const links = publicLinks(ai.role, ai.ids, items, docs);
  assert(links[2].endsWith("?step=compare&size=8#investigation"));
  assert(
    links.every(
      (x) =>
        x.startsWith("https://www.gshankar.me/") &&
        !x.includes("UnlistedVendor"),
    ),
  );
  assert.equal(snapshot(db).revision, before);
  assert.equal(library(docs.map((d) => ({ ...d, live: null }))).length, 0);
});
