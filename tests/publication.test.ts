import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { files, hash } from "../studio/paths";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  index,
  inspectText,
  privateMarkers,
  copyExact,
  changes,
  snapshot,
} from "../studio/publish/package";
import { Store } from "../studio/db";
test("Only approved content enters the release with no unreferenced legacy personal files", () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "gs-inventory-")));
  try {
    db.initialize("");
    const before = snapshot(db),
      d = db.get("home:home");
    db.save([
      { ...d, base: d.rev, data: { ...d.data, intro: "GS_PRIVATE_CANARY" } },
    ]);
    const next = snapshot(db);
    assert.deepEqual(
      files("public").filter((f) => f !== "release-id.txt"),
      [...next.data.assets.keys()].map((p) => p.slice(1)).sort(),
    );
    assert.match(
      readFileSync("public/release-id.txt", "utf8"),
      /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/,
    );
    assert(!next.data.assets.has("/release-id.txt"));
    for (const [path, digest] of next.data.assets)
      assert.equal(hash(readFileSync("public" + path)), digest, path);
    for (const name of ["settings", "extensions", "constellation", "seo"])
      assert.deepEqual(
        JSON.parse(readFileSync("src/snapshot/" + name + ".json", "utf8")),
        next.data.records[name],
        name,
      );
    assert.equal(before.revision, next.revision);
    assert(!JSON.stringify(next.data.records).includes("GS_PRIVATE_CANARY"));
    assert(!next.data.assets.has("/cover-letter.pdf"));
    assert(!next.data.assets.has("/images/old_avatar.jpg"));
    assert(next.data.assets.has("/images/avatar.jpg"));
    assert.equal(
      next.routes.filter((p) => p.startsWith("/projects/")).length,
      8,
    );
    assert.deepEqual(changes(before.rows, next.rows), []);
    assert.throws(() =>
      inspectText("GS_PRIVATE_CANARY", privateMarkers(db.all())),
    );
  } finally {
    db.close();
  }
});
test("Modified files, inherited provider links, private markers and credential-shaped files fail closed", () => {
  const tmp = mkdtempSync(join(tmpdir(), "gs-seal-"));
  const p = join(tmp, "a.json");
  writeFileSync(p, "{}");
  const files = index(tmp, []);
  writeFileSync(p, "modified");
  assert.throws(() => copyExact(tmp, join(tmp, "new"), files));
  for (const v of [
    "GS_PRIVATE_CANARY",
    "owner.key",
    "/api/action",
    "VERCEL_TOKEN=fixture",
    "C:/Users/example/private",
  ]) {
    writeFileSync(p, v);
    assert.throws(() => index(tmp, privateMarkers([])));
  }
  writeFileSync(p, "{}");
  mkdirSync(join(tmp, ".vercel"));
  assert.throws(() => index(tmp, []));
});
