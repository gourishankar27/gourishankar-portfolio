import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store } from "../studio/db";
import { owner } from "../studio/auth";
import { serve } from "../studio/server";
test("Authenticated Studio rejects anonymous changes, wrong origin and missing CSRF header", async () => {
  const db = new Store(mkdtempSync(join(tmpdir(), "owner-")));
  db.initialize("");
  const servers = await serve(db, 3397, 3398, "studio");
  try {
    const origin = "http://127.0.0.1:3397";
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
    assert.equal((await req({ action: "state" }, { cookie })).status, 403);
  } finally {
    servers.forEach((s) => s.close());
    db.close();
  }
});
