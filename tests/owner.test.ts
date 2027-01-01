import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store } from "../studio/db";
import { owner } from "../studio/auth";
import { serve } from "../studio/server";
test("Studio protects preview assets and edits while allowing public ADA video ranges", async () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "owner-")));
  db.initialize("");
  const servers = await serve(db, 3397, 3398);
  try {
    const origin = "http://127.0.0.1:3397";
    const preview = "http://127.0.0.1:3398";
    const media = preview + "/api/preview-assets/";
    assert.equal((await fetch(preview + "/api/preview")).status, 403);
    assert.equal((await fetch(media + "home.webp")).status, 403);
    function req(data: object, overrides: Record<string, string> = {}) {
      return fetch(origin + "/api/action", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-studio": "owner",
          origin,
          ...overrides,
        },
        body: JSON.stringify(data),
      });
    }
    assert.equal((await req({ action: "save" })).status, 403);
    assert.equal((await req({ action: "login", value: "bad" })).status, 400);
    const r = await req({ action: "login", value: owner(db.dir) });
    assert.equal(r.status, 200);
    const cookie = r.headers.get("set-cookie")!.split(";")[0];
    const get = (name: string) => fetch(media + name, { headers: { cookie } });
    const home = await get("home.webp");
    assert.equal(home.headers.get("content-type"), "image/webp");
    assert.deepEqual(
      Buffer.from(await home.arrayBuffer()),
      readFileSync("src/components/projects/ada/media/home.webp"),
    );
    assert.equal((await get("unknown.webp")).status, 403);
    const movie = (range: string) =>
      fetch(preview + "/media/tour.mp4", { headers: { range } });
    const clip = await movie("bytes=0-15");
    assert.equal(clip.status, 206);
    assert.equal(clip.headers.get("content-type"), "video/mp4");
    assert.match(clip.headers.get("content-range")!, /^bytes 0-15\/\d+$/);
    assert.deepEqual(
      Buffer.from(await clip.arrayBuffer()),
      readFileSync("src/components/projects/ada/media/tour.mp4").subarray(
        0,
        16,
      ),
    );
    assert.equal((await movie("bytes=30-10")).status, 416);
    assert.equal((await req({ action: "state" }, { cookie })).status, 200);
    assert.equal(
      (
        await req(
          { action: "save" },
          { cookie, origin: "https://invalid.test" },
        )
      ).status,
      403,
    );
    assert.equal(
      (await req({ action: "save" }, { cookie, "x-studio": "" })).status,
      403,
    );
    const publish = {
      action: "publisher",
      payload: {
        op: "goLive",
        confirmed: true,
        request: crypto.randomUUID(),
        fingerprint: "a".repeat(64),
      },
    };
    assert.equal((await req(publish)).status, 403);
    assert.equal(
      (await req(publish, { cookie, origin: "https://invalid.test" })).status,
      403,
    );
    assert.equal((await req(publish, { cookie, "x-studio": "" })).status, 403);
    await req({ action: "logout" }, { cookie });
    assert.equal((await get("home.webp")).status, 403);
    assert.equal((await req({ action: "state" }, { cookie })).status, 403);
  } finally {
    servers.forEach((s) => s.close());
    db.close();
  }
});
