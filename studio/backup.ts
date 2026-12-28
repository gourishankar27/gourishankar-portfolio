import {
  randomUUID,
  randomBytes,
  createCipheriv,
  createDecipheriv,
  scryptSync,
} from "node:crypto";
import {
  mkdirSync,
  readFileSync,
  copyFileSync,
  writeFileSync,
  existsSync,
  readdirSync,
  statSync,
} from "node:fs";

import { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import { Store } from "./db";
import { now } from "./model";
import { child, json, write, hash, files, blob } from "./paths";
import { emit } from "./project";
const format = z.strictObject({
  id: z.uuid(),
  schema: z.union([z.literal(1), z.literal(2)]),
  created: z.string(),
  records: z.number(),
  inventory: z.record(
    z.string().regex(/^(studio\.sqlite|objects\/[a-f0-9]{64})$/),
    z.string().regex(/^[a-f0-9]{64}$/),
  ),
});
/** An encrypted copy may be the only surviving file on a replacement PC. */
export function encryptedCopies(dir: string) {
  const folder = child(dir, "backups");
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter((f) => f.isFile() && f.name.endsWith(".gsbak"))
    .map((f) => f.name.slice(0, -6))
    .filter((id) => z.uuid().safeParse(id).success)
    .sort();
}
export function validateBackup(dir: string) {
  const manifest = format.parse(json(child(dir, "backup.json")));
  if (!manifest.inventory["studio.sqlite"]) throw Error("Missing database");
  for (const [path, digest] of Object.entries(manifest.inventory))
    if (hash(readFileSync(child(dir, path))) !== digest)
      throw Error("Backup checksum failed: " + path);
  const db = new DatabaseSync(child(dir, "studio.sqlite"), { readOnly: true });
  try {
    if (
      db.prepare("PRAGMA user_version").get()?.user_version !==
        manifest.schema ||
      db.prepare("PRAGMA integrity_check").get()?.integrity_check !== "ok" ||
      db.prepare("PRAGMA foreign_key_check").all().length ||
      db.prepare("SELECT count(*) AS n FROM documents").get()?.n !==
        manifest.records
    )
      throw Error("Invalid backup database");
    for (const row of db
      .prepare(
        "SELECT body FROM revisions JOIN documents USING(key) WHERE kind='media'",
      )
      .all()) {
      const v = JSON.parse(String(row.body));
      for (const digest of [v.hash, v.webHash])
        if (manifest.inventory["objects/" + digest] !== digest)
          throw Error("Missing asset");
    }
  } finally {
    db.close();
  }
  return manifest;
}
export function backup(db: Store) {
  const id = randomUUID(),
    created = now(),
    folder = child(db.dir, "backups", id);
  mkdirSync(child(folder, "objects"), { recursive: true });
  const snapshot = child(folder, "studio.sqlite");
  db.db.prepare("VACUUM INTO ?").run(snapshot);
  const inventory: Record<string, string> = {
    "studio.sqlite": hash(readFileSync(snapshot)),
  };
  for (const file of files(child(db.dir, "objects"))) {
    const bytes = blob(db.dir, file);
    writeFileSync(child(folder, "objects", file), bytes, { flag: "wx" });
    inventory["objects/" + file] = file;
  }
  write(child(folder, "backup.json"), {
    id,
    created,
    schema: 2,
    records: db.check(),
    inventory,
  });
  const result = validateBackup(folder);
  db.db.prepare("INSERT INTO backups VALUES(?,?,?,?)").run(
    id,
    created,
    now(),
    Object.keys(inventory).reduce(
      (s, x) => s + statSync(child(folder, x)).size,
      0,
    ),
  );
  db.log("Backup verified", id);
  return result;
}
export function verify(db: Store, id: string) {
  const folder = child(db.dir, "backups", z.uuid().parse(id));
  const result = validateBackup(folder);
  db.db.prepare("UPDATE backups SET verified=? WHERE id=?").run(now(), id);
  return result;
}
export function recover(db: Store, folder: string) {
  const m = validateBackup(folder),
    id = randomUUID(),
    destination = child(db.dir, "restores", id);
  if (existsSync(destination)) throw Error("Destination in use");
  mkdirSync(child(destination, "objects"), { recursive: true });
  for (const key of Object.keys(m.inventory))
    copyFileSync(child(folder, key), child(destination, key));
  const copy = new Store(destination);
  try {
    const rows = db.db.prepare("SELECT * FROM withdrawals").all();
    copy.tx(() => {
      // Retain audit history, never reactivate publication authority on a restored machine.
      copy.db.exec(
        "DELETE FROM signoffs; DELETE FROM channels; DELETE FROM settings WHERE name LIKE 'production-%'",
      );
      copy.db
        .prepare(
          "UPDATE jobs SET state='Interrupted', detail='Recovered from backup. Check provider history.' WHERE state IN ('Preparing','Validating','Uploading','Building','Verifying','Rollback requested','Reconciling')",
        )
        .run();
      for (const row of rows) {
        const key = String(row.key);
        if (copy.db.prepare("SELECT 1 FROM documents WHERE key=?").get(key)) {
          copy.db
            .prepare("INSERT OR REPLACE INTO withdrawals VALUES(?,?)")
            .run(key, String(row.updated));
          copy.db
            .prepare(
              "UPDATE documents SET approved=NULL,state='withdrawn' WHERE key=?",
            )
            .run(key);
        }
      }
    });
    const records = copy.check();
    const current = db.all();
    const changed = copy
      .all()
      .filter(
        (d) =>
          JSON.stringify(current.find((v) => v.key === d.key)) !==
          JSON.stringify(d),
      )
      .map((x) => x.key);
    const output = emit(copy, child(destination, "verified-content"));
    return {
      id,
      records,
      changed,
      assets: Object.keys(m.inventory).length - 1,
      contentHash: hash(JSON.stringify(output)),
    };
  } finally {
    copy.close();
  }
}
export function encrypted(db: Store, id: string, pass: string) {
  if (pass.length < 14) throw Error("Use at least 14 characters");
  const m = verify(db, id),
    dir = child(db.dir, "backups", m.id);
  const salt = randomBytes(16),
    iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", scryptSync(pass, salt, 32), iv);
  const payload = JSON.stringify(
    Object.fromEntries(
      ["backup.json", ...Object.keys(m.inventory)].map((p) => [
        p,
        readFileSync(child(dir, p)).toString("base64"),
      ]),
    ),
  );
  const body = Buffer.concat([cipher.update(payload, "utf8"), cipher.final()]);
  const file = m.id + ".gsbak";
  writeFileSync(
    child(db.dir, "backups", file),
    Buffer.concat([Buffer.from("GS01"), salt, iv, cipher.getAuthTag(), body]),
    { flag: "wx" },
  );
  return file;
}
export function decrypt(db: Store, id: string, pass: string) {
  const file = child(db.dir, "backups", z.uuid().parse(id) + ".gsbak"),
    raw = readFileSync(file);
  if (raw.toString("ascii", 0, 4) !== "GS01") throw Error("Unsupported backup");
  const cipher = createDecipheriv(
    "aes-256-gcm",
    scryptSync(pass, raw.subarray(4, 20), 32),
    raw.subarray(20, 32),
  );
  cipher.setAuthTag(raw.subarray(32, 48));
  const data = JSON.parse(
    Buffer.concat([cipher.update(raw.subarray(48)), cipher.final()]).toString(),
  );
  const m = format.parse(
    JSON.parse(Buffer.from(data["backup.json"], "base64").toString()),
  );
  if (m.id !== id) throw Error("Use the original backup filename");
  const dir = child(db.dir, "imports", randomUUID());
  mkdirSync(child(dir, "objects"), { recursive: true });
  for (const file of ["backup.json", ...Object.keys(m.inventory)])
    writeFileSync(child(dir, file), Buffer.from(data[file], "base64"), {
      flag: "wx",
    });
  return recover(db, dir);
}
