import { decide } from "./advisories";
import { impact, reviewKey } from "./impact";
import { pack, transfer } from "./transfer";
import { statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { Store } from "./db";
import { now } from "./model";
import { backup, verify, encrypted, recover, decrypt } from "./backup";
import { diff } from "./release";
import { randomUUID } from "node:crypto";
import { publishAction } from "./publish/jobs";
import { getManifest } from "./publish/package";
import { child, files } from "./paths";
import { installed } from "./assistant";
import questions from "../tests/questions.json";
import { ask } from "./assistant";
import { compose } from "./project";
const limits = z
  .strictObject({
    warn: z.number().min(1).max(99),
    critical: z.number().min(2).max(100),
    visits: z.number().int().nonnegative(),
    mb: z.number().nonnegative(),
    cap: z.number().positive(),
    usage: z.number().min(-1),
    date: z.string().max(10),
  })
  .refine((x) => x.warn < x.critical);
export function status(db: Store) {
  const dir = db.dir,
    docs = db.all(),
    media = docs.filter((d) => d.kind === "media");
  function bytes(p: string) {
    return existsSync(p) ? statSync(p).size : 0;
  }
  function total(folder: string) {
    const p = child(dir, folder);
    return files(p).reduce((n, f) => n + bytes(join(p, f)), 0);
  }
  const last = db.db
    .prepare(
      "SELECT created,manifest FROM releases WHERE status='validated' ORDER BY created DESC LIMIT 1",
    )
    .get();
  let matched: number | null = null;
  try {
    const snapshot = compose(db).records;
    matched = (questions as [string, string[]][]).filter(
      ([q, ids]) =>
        ask(snapshot, q)
          .map((x) => x.id)
          .sort()
          .join() === ids.slice().sort().join(),
    ).length;
  } catch {
    matched = null;
  }
  return {
    search:
      matched === null
        ? "Fix approved content to evaluate"
        : matched + " / " + questions.length + " curated questions",
    database:
      bytes(child(dir, "studio.sqlite")) +
      bytes(child(dir, "studio.sqlite-wal")),
    objects: total("objects"),
    backups: total("backups"),
    publicSize: media
      .filter((d) => d.approved && d.data.category !== "Raw dataset")
      .reduce((n, d) => n + Number(d.data.webBytes), 0),
    largest: media
      .sort((a, b) => Number(b.data.bytes) - Number(a.data.bytes))
      .slice(0, 6)
      .map((d) => [d.data.name, d.data.bytes]),
    last: last?.created,
    size: last ? JSON.parse(String(last.manifest)).size : 0,
    thresholds: db.setting("limits") || {
      warn: 70,
      critical: 90,
      visits: 10000,
      mb: 2,
      cap: 100,
      usage: -1,
      date: "",
    },
    validation: db.setting("validation"),
    reports: (db.setting("reports") ||
      (db.setting("report") ? [db.setting("report")] : [])) as {
      source: string;
      metric: string;
      date: string;
      value: number;
    }[],
    report: db.setting("report"),
  };
}
export async function operations(db: Store, input: Record<string, unknown>) {
  const id = String(input.id);
  switch (input.action) {
    case "reviewDecision":
      return decide(db, input.decision);
    case "pack":
      return pack(db, String(input.key), input.media);
    case "dryRun":
    case "importDraft":
      return transfer(db, input);
    case "answersDiff": {
      const approved = compose(db).records,
        draft = compose(db, "draft").records;
      return questions.flatMap(([q]) => {
        const before = ask(approved, String(q)),
          after = ask(draft, String(q));
        return JSON.stringify(before) === JSON.stringify(after)
          ? []
          : [{ q, before, after }];
      });
    }
    case "backup":
      return backup(db);
    case "verify":
      return verify(db, id);
    case "recover":
      return recover(db, child(db.dir, "backups", z.uuid().parse(id)));
    case "encrypt":
      return encrypted(db, id, String(input.pass || ""));
    case "decrypt":
      return decrypt(db, id, String(input.pass || ""));
    case "report": {
      const report = z
        .strictObject({
          source: z.enum(["Search Console", "Lighthouse", "Usability"]),
          date: z.iso.date(),
          metric: z.string().max(100),
          value: z.number().nonnegative(),
        })
        .parse(input.report);
      if (!report.metric.trim()) throw Error("Choose a metric");
      db.tx(() => {
        const history =
          db.setting("reports") ||
          (db.setting("report") ? [db.setting("report")] : []);
        db.put("reports", [report, ...history]);
        db.put("report", report);
      });
      return report;
    }
    case "limits":
      db.put("limits", limits.parse(input.limits));
      return true;
    case "system":
      return { ...status(db), models: await installed() };
    case "reviewKey":
      return reviewKey(db);
    case "impact":
      return impact(db);
    case "diff":
      return diff(db);
    case "validate": {
      const data = compose(db);
      db.check();
      const result = {
        date: now(),
        records: data.docs.length,
        assets: data.assets.size,
      };
      db.put("validation", result);
      return result;
    }
    case "prepare": {
      const result = await publishAction(
        db,
        {
          op: "prepare",
          environment: "local",
          simulation: true,
          request: randomUUID(),
        },
        true,
      );
      if (
        !result ||
        typeof result !== "object" ||
        !("release" in result) ||
        !result.release
      )
        throw Error(
          result && typeof result === "object" && "detail" in result
            ? String(result.detail)
            : "Release preparation failed",
        );
      return getManifest(db, String(result.release));
    }
    case "manifest":
      return JSON.parse(
        String(
          db.db.prepare("SELECT manifest FROM releases WHERE id=?").get(id)
            ?.manifest,
        ),
      );
    default:
      throw Error("Unknown action");
  }
}
