import { aggregateErrors } from "./evaluation";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, existsSync } from "node:fs";
import { child, dataDir, home } from "./paths";
import {
  clean,
  keyOf,
  now,
  type Doc,
  type Item,
  type State,
  type Fields,
} from "./model";
import { seed } from "./import";
import { graph } from "./graph";

export class Store {
  db: DatabaseSync;
  dir: string;
  constructor(dir = dataDir) {
    this.dir = home(dir);
    this.db = new DatabaseSync(child(dir, "studio.sqlite"));
    this.db.exec(
      "PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL",
    );
    const version = this.db.prepare("pragma user_version").get()!.user_version;
    if (version === 0)
      this.tx(() => this.db.exec(readFileSync("studio/schema.sql", "utf8")));
    else if (version !== 1 && version !== 2)
      throw Error(
        "Unsupported database version. Open a restored copy with its matching Studio version.",
      );
    if (version !== 2)
      this.tx(() =>
        this.db.exec(readFileSync("studio/publish/schema.sql", "utf8")),
      );
  }
  tx<T>(fn: () => T): T {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const r = fn();
      this.db.exec("COMMIT");
      return r;
    } catch (e) {
      this.db.exec("ROLLBACK");
      throw e;
    }
  }
  all(mode: "rev" | "approved" | "live" = "rev"): Doc[] {
    return this.db
      .prepare(
        "SELECT d.*,r.rev AS selected,r.updated,r.body FROM documents d JOIN revisions r ON d.key=r.key AND d." +
          mode +
          "=r.rev ORDER BY d.rowid",
      )
      .all()
      .map(
        ({ body, selected, ...r }) =>
          ({ ...r, rev: selected, data: JSON.parse(String(body)) }) as Doc,
      );
  }
  get(key: string) {
    const d = this.all().find((x) => x.key === key);
    if (!d) throw Error("Unknown document");
    return d;
  }
  log(action: string, key: string) {
    this.db
      .prepare("INSERT INTO activity(action,key,updated) VALUES(?,?,?)")
      .run(action, key, now());
  }
  setting(name: string) {
    return JSON.parse(
      String(
        this.db.prepare("SELECT value FROM settings WHERE name=?").get(name)
          ?.value ?? "null",
      ),
    );
  }
  put(name: string, value: unknown) {
    this.db
      .prepare("INSERT OR REPLACE INTO settings VALUES(?,?)")
      .run(name, JSON.stringify(value));
  }
  history(key: string) {
    return this.db
      .prepare(
        "SELECT rev,updated,summary,body FROM revisions WHERE key=? ORDER BY rev DESC",
      )
      .all(key)
      .map(({ body, rev, updated, summary }) => ({
        rev: Number(rev),
        updated: String(updated),
        summary: String(summary),
        data: JSON.parse(String(body)) as Fields,
      }));
  }
  index() {
    const docs = this.all();
    this.db.exec(
      "DELETE FROM dependencies;DELETE FROM project_sections;DELETE FROM project_tech",
    );
    const edge = this.db.prepare("INSERT INTO dependencies VALUES(?,?,?)");
    for (const e of graph(docs).edges) edge.run(e.source, e.target, e.reason);
    for (const d of docs.filter((d) => d.kind === "project")) {
      for (const [i, s] of (d.data.sections as { id: string }[]).entries())
        this.db
          .prepare("INSERT INTO project_sections VALUES(?,?,?)")
          .run(d.key, s.id, i);
      for (const t of d.data.tech as string[]) {
        this.db.prepare("INSERT OR IGNORE INTO technologies VALUES(?)").run(t);
        this.db
          .prepare("INSERT OR IGNORE INTO project_tech VALUES(?,?)")
          .run(d.key, t);
      }
    }
  }
  initialize(folder?: string) {
    if (this.db.prepare("SELECT 1 FROM documents LIMIT 1").get()) return;
    const items = seed(this.dir, folder);
    this.tx(() => {
      if (this.db.prepare("SELECT 1 FROM documents LIMIT 1").get()) return;
      for (const d of items)
        this.append(d, 0, "Phase 2 import", d.kind !== "article");
      this.index();
      this.log("Imported baseline", "b78b33b");
    });
  }
  private append(item: Item, base: number, summary: string, live = false) {
    const { kind, id, data } = clean(item),
      key = keyOf(item);
    const old = this.db
      .prepare("SELECT rev FROM documents WHERE key=?")
      .get(key);
    if ((old?.rev ?? 0) !== base)
      throw Error(
        "Another edit was saved. Copy your changes before reloading.",
      );
    if (!old)
      this.db
        .prepare(
          "INSERT INTO documents(key,kind,id,rev,state) VALUES(?,?,?,1,'draft')",
        )
        .run(key, kind, id);
    this.db
      .prepare("INSERT INTO revisions VALUES(?,?,?,?,?)")
      .run(key, base + 1, now(), summary.slice(0, 300), JSON.stringify(data));
    this.db
      .prepare("UPDATE documents SET rev=?,state='draft' WHERE key=?")
      .run(base + 1, key);
    if (live)
      this.db
        .prepare(
          "UPDATE documents SET live=rev,approved=rev,state='approved' WHERE key=?",
        )
        .run(key);
    this.log(summary, key);
  }
  importOnce(receipt: string, id: string, items: Item[]) {
    return this.tx(() => {
      if (this.setting(receipt)) throw Error("Already imported");
      for (const item of items) this.append(item, 0, "Transferred privately");
      this.index();
      this.put(receipt, id);
    });
  }
  save(items: (Item & { base: number })[], summary = "Saved changes") {
    return this.tx(() => {
      for (const d of items) this.append(d, d.base, summary);
      this.index();
      return this.get(keyOf(items[0]));
    });
  }
  restore(key: string, base: number, revision: number) {
    const old = this.history(key).find((r) => r.rev === revision);
    if (!old) throw Error("Unknown revision");
    return this.save(
      [{ ...this.get(key), base, data: old.data }],
      "Restored revision " + revision,
    );
  }
  transition(key: string, base: number, state: State, checked = false) {
    this.tx(() => {
      const d = this.get(key);
      if (d.rev !== base)
        throw Error("Stale revision. Refresh to review changes.");
      if (state === "approved" && (d.state !== "review" || !checked))
        throw Error("Review and confirm the affected records first");
      if (state === "approved") {
        if (d.key === "story:investigation") {
          const errors = aggregateErrors(d, this.all("approved"));
          if (errors.length) throw Error(errors.join(". "));
        }
        if (this.db.prepare("SELECT 1 FROM withdrawals WHERE key=?").get(key))
          throw Error("Withdrawn. Create a new reviewed record.");
        if (
          ["measurement", "dataset", "media"].includes(d.kind) &&
          !d.data.distribution
        )
          throw Error("Confirm public distribution rights");
        if (
          d.kind === "measurement" &&
          (!d.data.verified ||
            !d.data.source ||
            !d.data.definition ||
            !d.data.revision ||
            !d.data.conditions ||
            d.data.classification === "Unverified draft")
        )
          throw Error("Verify the measurement, conditions and source revision");
      }
      if (state === "withdrawn")
        this.db
          .prepare("INSERT OR REPLACE INTO withdrawals VALUES(?,?)")
          .run(key, now());
      const approved =
        state === "approved"
          ? base
          : ["archived", "withdrawn"].includes(state)
            ? null
            : d.approved;
      this.db
        .prepare("UPDATE documents SET state=?,approved=? WHERE key=?")
        .run(state, approved, key);
      this.log(state, key);
    });
  }
  check() {
    if (
      this.db.prepare("PRAGMA quick_check").get()?.quick_check !== "ok" ||
      this.db.prepare("PRAGMA foreign_key_check").all().length
    )
      throw Error("Database integrity error");
    return this.all().length;
  }
  close() {
    this.db.close();
  }
}
export function initialize(dir = dataDir) {
  const exist = existsSync(child(dir, "studio.sqlite"));
  const db = new Store(dir);
  if (!exist || !db.check()) db.initialize();
  return db;
}
