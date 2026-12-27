import { test } from "node:test";
import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Store } from "../studio/db";
import {
  backup,
  verify,
  recover,
  encrypted,
  decrypt,
  encryptedCopies,
} from "../studio/backup";
import { hash } from "../studio/paths";
import { compose, emit } from "../studio/project";
import { scan, markers } from "../studio/release";
test("Checksummed SQLite backup, encrypted copy, restore to empty storage and output parity", () => {
  const dir = mkdtempSync(join(tmpdir(), "gs-restore-")),
    db = new Store(dir);
  db.initialize("");
  const d = db.get("home:home");
  db.save([{ ...d, base: 1, data: { ...d.data, intro: "GS_PRIVATE_CANARY" } }]);
  const before = emit(db, join(dir, "export"));
  assert(scan(join(dir, "export"), markers(db.all())) >= 88);
  writeFileSync(join(dir, "export/public/leak.txt"), "GS_PRIVATE_CANARY");
  assert.throws(() => scan(join(dir, "export"), markers(db.all())));
  const b = backup(db),
    folder = join(dir, "backups", b.id);
  assert.equal(verify(db, b.id).records, db.check());
  const x = recover(db, folder);
  assert.deepEqual(x.changed, []);
  assert.equal(x.contentHash, hash(JSON.stringify(before)));
  const pass = "Synthetic exercise only";
  const file = encrypted(db, b.id, pass);
  const fresh = new Store(mkdtempSync(join(tmpdir(), "gs-new-device-")));
  try {
    assert.deepEqual(encryptedCopies(fresh.dir), []);
    mkdirSync(join(fresh.dir, "backups"));
    copyFileSync(join(dir, "backups", file), join(fresh.dir, "backups", file));
    writeFileSync(join(fresh.dir, "backups", "invalid.gsbak"), "invalid");
    assert.deepEqual(encryptedCopies(fresh.dir), [b.id]);
    assert.equal(decrypt(fresh, b.id, pass).contentHash, x.contentHash);
    assert.equal(fresh.check(), 0);
  } finally {
    fresh.close();
  }
  assert.throws(() => decrypt(db, b.id, "incorrect"));
  assert.equal(decrypt(db, b.id, pass).contentHash, x.contentHash);
  db.transition("measurement:flange-error", 1, "withdrawn");
  const prior = recover(db, folder);
  const recovered = new Store(join(dir, "restores", prior.id));
  try {
    const claim = recovered.get("measurement:flange-error");
    assert.equal(claim.state, "withdrawn");
    assert(!JSON.stringify(compose(recovered).records).includes("0.817"));
    recovered.transition(claim.key, claim.rev, "review");
    assert.throws(
      () => recovered.transition(claim.key, claim.rev, "approved", true),
      /Withdrawn/,
    );
  } finally {
    recovered.close();
  }
  writeFileSync(join(folder, "studio.sqlite"), "invalid");
  assert.throws(() => verify(db, b.id));
  assert.equal(db.check(), b.records);
  db.close();
});
