import {
  live,
  liveError,
  previewLive,
  publishLive,
  receipt,
  type LiveServices,
} from "./live";
import { channel as liveChannel } from "./live-git";
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { existsSync } from "node:fs";
import { z } from "zod";
import { toDataURL } from "qrcode";
import { child, productionAllowed } from "../paths";
import { now } from "../model";
import type { Store } from "../db";
import { diff, prepare } from "../release";
import {
  getManifest,
  validate,
  location,
  changes,
  destinations,
  type Manifest,
  type Target,
} from "./package";
import { safeError, target, permission, deploymentHost } from "./targets";
import { provider, type Provider, type Deployment } from "./provider";
import { localPort, running, startListener } from "./runtime";
export async function rehearsalAccess(db: Store, key: string) {
  const prior = job(db, key);
  if (!prior.verified || !prior.release)
    throw Error("Verify this rehearsal first");
  const m = validate(db, prior.release, true);
  if (m.target.provider !== "simulation" || m.target.environment !== "review")
    throw Error("Select a protected simulation");
  const port = 3500 + m.version,
    row = running(db, port);
  if (!row || row.id !== m.id || prior.url !== "http://localhost:" + port)
    throw Error("Reopen the verified rehearsal first");
  const res = await fetch("http://127.0.0.1:" + port + "/__local_access", {
    headers: { "x-control": row.control },
    redirect: "error",
    signal: AbortSignal.timeout(3000),
  });
  const ticket = z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .parse(await res.text());
  return { ticket, port, url: prior.url };
}

const id = z.uuid();
const pending = [
  "Preparing",
  "Validating",
  "Uploading",
  "Building",
  "Verifying",
  "Rollback requested",
  "Reconciling",
];
type Job = {
  id: string;
  request: string;
  release: string | null;
  operation: string;
  target: string;
  state: string;
  detail: string;
  started: string;
  updated: string;
  pid: number;
  deployment: string | null;
  url: string | null;
  verified: string | null;
  previous: string | null;
  attempt: string | null;
};
const channel = (t: Target) =>
  [t.provider, t.environment, t.team, t.project].join("/");
const command = z.discriminatedUnion("op", [
  z.strictObject({ op: z.literal("status") }),
  z.strictObject({ op: z.literal("reviewLive") }),
  z.strictObject({
    op: z.literal("goLive"),
    fingerprint: z.string().regex(/^[a-f0-9]{64}$/),
    request: id,
    confirmed: z.literal(true),
  }),
  z.strictObject({ op: z.literal("checkLive"), job: id, request: id }),
  z.strictObject({
    op: z.literal("prepare"),
    environment: destinations,
    simulation: z.boolean(),
    request: id,
  }),
  z.strictObject({
    op: z.literal("inspect"),
    release: id,
    against: id.optional(),
  }),
  z.strictObject({
    op: z.literal("approve"),
    release: id,
    digest: z.string().length(64),
    reviewed: z.literal(true),
  }),
  z.strictObject({ op: z.literal("check"), release: id }),
  z.strictObject({ op: z.literal("preflight"), release: id }),
  z.strictObject({ op: z.literal("cancel"), job: id }),
  z.strictObject({
    op: z.literal("publish"),
    release: id,
    digest: z.string().length(64),
    request: id,
    confirmed: z.literal(true),
  }),
  z.strictObject({ op: z.literal("verify"), job: id, request: id }),
  z.strictObject({ op: z.literal("reconcile"), job: id, request: id }),
  z.strictObject({
    op: z.literal("restore"),
    job: id,
    request: id,
    confirmed: z.literal(true),
  }),
  z.strictObject({ op: z.literal("phone"), job: id }),
  z.strictObject({
    op: z.literal("archive"),
    release: id,
    confirmed: z.literal(true),
  }),
]);
function job(db: Store, key: string) {
  const r = db.db.prepare("SELECT * FROM jobs WHERE id=?").get(id.parse(key));
  if (!r) throw Error("Unknown job");
  return r as Job;
}
function active(db: Store, t: string) {
  return (
    String(
      db.db.prepare("SELECT job FROM channels WHERE target=?").get(t)?.job ||
        "",
    ) || null
  );
}
function signature(db: Store, m: Manifest) {
  return (
    db.db
      .prepare("SELECT reviewed FROM signoffs WHERE release=? AND digest=?")
      .get(m.id, m.digest)?.reviewed || null
  );
}
function signed(db: Store, m: Manifest) {
  if (!signature(db, m) || db.setting("archived-" + m.id))
    throw Error("Release needs deliberate approval");
}
export function interrupt(db: Store) {
  for (const row of db.db.prepare("SELECT id,state,pid FROM jobs").all()) {
    if (!pending.includes(String(row.state)) || row.pid === process.pid)
      continue;
    try {
      process.kill(Number(row.pid), 0);
    } catch {
      db.db
        .prepare(
          "UPDATE jobs SET state='Interrupted',updated=?,detail='Interrupted. Reconcile before retrying.' WHERE id=? AND state=?",
        )
        .run(now(), row.id, row.state);
    }
  }
}
function reserve(
  db: Store,
  request: string,
  operation: string,
  t: string,
  release: string | null,
  start: string,
  attempt?: string,
) {
  interrupt(db);
  return db.tx(() => {
    const same = db.db
      .prepare("SELECT id FROM jobs WHERE request=?")
      .get(request);
    if (same) return { row: job(db, String(same.id)), fresh: false };
    const running = db.db
      .prepare("SELECT id,state FROM jobs")
      .all()
      .find((x) => pending.includes(String(x.state)));
    if (running) throw Error("Another job is still active");
    if (operation === "publish") {
      const duplicate = db.db
        .prepare(
          "SELECT * FROM jobs WHERE release=? AND target=? AND operation IN ('publish','reconcile') ORDER BY rowid DESC LIMIT 1",
        )
        .get(release, t) as Job | undefined;
      if (
        duplicate &&
        !["Deployment failed", "Cancelled", "Retry allowed"].includes(
          duplicate.state,
        )
      )
        return { row: duplicate, fresh: false };
    }
    const key = randomUUID(),
      date = now();
    db.db
      .prepare(
        "INSERT INTO jobs(id,request,release,operation,target,state,detail,started,updated,pid,previous,attempt) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
      )
      .run(
        key,
        request,
        release,
        operation,
        t,
        start,
        "Queued on this computer",
        date,
        date,
        process.pid,
        active(db, t),
        attempt || key,
      );
    return { row: job(db, key), fresh: true };
  });
}
const cancel = new Set<string>();
function checkCancel(k: string) {
  if (cancel.has(k)) throw Error("Cancelled");
}
function note(
  db: Store,
  k: string,
  state: string,
  detail: string,
  deployment?: Deployment,
) {
  db.db
    .prepare(
      "UPDATE jobs SET state=?,detail=?,updated=?,deployment=COALESCE(?,deployment),url=COALESCE(?,url) WHERE id=?",
    )
    .run(
      state,
      detail,
      now(),
      deployment?.id ?? null,
      deployment?.url ?? null,
      k,
    );
}
export async function deliver(
  m: Manifest,
  key: string,
  api: Provider,
  progress: (s: string, d?: Deployment) => void,
  guard: () => void,
  existing?: Deployment,
  onlyFind = false,
) {
  await api.inspect(m);
  guard();
  let d = existing;
  if (!d) {
    progress("Reconciling");
    d = await api.find(m, key);
    if (!d && onlyFind)
      throw Error("Deployment not found. Recheck history before retrying.");
    if (!d) {
      guard();
      progress("Uploading");
      d = await api.upload(m, key);
    }
  }
  for (let tries = 0; !d.ready && tries < 160; tries++) {
    progress("Building", d);
    await sleep(3000);
    const next = await api.find(m, key);
    if (next && next.id !== d.id)
      throw Error("Deployment changed during build");
    if (next) d = next;
  }
  if (!d.ready) throw Error("Build timed out. Reconcile the existing request.");
  progress("Verifying", d);
  guard();
  const count = await api.verify(m, d);
  guard();
  return { d, count };
}
function background(
  db: Store,
  reservation: ReturnType<typeof reserve>,
  fn: (key: string) => Promise<void>,
  wait: boolean,
) {
  const { row, fresh } = reservation;
  if (!fresh) return row;
  const work = async () => {
    try {
      checkCancel(row.id);
      await fn(row.id);
    } catch (e) {
      const current = job(db, row.id);
      const state = cancel.has(row.id)
        ? "Cancelled"
        : row.target === liveChannel
          ? current.deployment
            ? "Check deployment"
            : "Publication stopped"
          : row.operation === "prepare"
            ? "Validation failed"
            : row.operation === "restore"
              ? "Rollback failed"
              : current.state === "Verifying"
                ? "Verification failed"
                : ["Building", "Uploading", "Reconciling"].includes(
                      current.state,
                    ) && row.target.startsWith("vercel/")
                  ? "Awaiting reconciliation"
                  : "Deployment failed";
      note(
        db,
        row.id,
        state,
        row.target === liveChannel ? liveError(e) : safeError(e),
      );
    } finally {
      cancel.delete(row.id);
    }
    return job(db, row.id);
  };
  if (wait) return work();
  setImmediate(() => void work());
  return row;
}
function describe(db: Store, m: Manifest) {
  return {
    id: m.id,
    version: m.version,
    revision: m.revision,
    created: m.created,
    commit: m.commit,
    target: m.target,
    files: Object.keys(m.upload).length,
    size: m.size,
    checks: m.checks,
    assets: m.assets.length,
    pages: m.routes.length,
    records: m.rows.length,
    warnings: m.warnings.length,
    digest: m.digest,
    signed: signature(db, m),
    archived: Boolean(db.setting("archived-" + m.id)),
    available: existsSync(child(location(db, m.id), "manifest.json")),
  };
}
export function statusPage(db: Store) {
  interrupt(db);
  const queue = db.db
    .prepare("SELECT * FROM jobs ORDER BY rowid DESC")
    .all() as Job[];
  const list = db.db
    .prepare(
      "SELECT id FROM releases WHERE status='validated' AND json_extract(manifest,'$.schema')=2 ORDER BY created DESC",
    )
    .all();
  const versions = list.map((r) => describe(db, getManifest(db, String(r.id))));
  const grants = ["review", "beta"]
    .map((env) => {
      const g = permission(db, destinations.parse(env));
      return g
        ? {
            environment: g.environment,
            host: g.host,
            scope: g.scope,
            project: g.project,
            digest: g.betaDigest,
          }
        : null;
    })
    .filter(Boolean);
  return {
    queue,
    localPort,
    offline: !productionAllowed(),
    productionLinks: Object.fromEntries(
      queue
        .filter((j) => j.target === liveChannel)
        .map((j) => [
          j.id,
          receipt.safeParse(db.setting("production-" + j.id)).data?.url,
        ]),
    ),
    versions,
    grants,
    channels: db.db.prepare("SELECT * FROM channels").all() as {
      target: string;
      job: string;
    }[],
    busy: queue.some((j) => pending.includes(j.state)),
    diff: diff(db),
    quota: db.setting("providerQuota") as {
      at: string;
      rows: { name: string; used: number; limit: number; unit: string }[];
    } | null,
  };
}
export function compare(db: Store, m: Manifest, against?: string) {
  const current = active(db, channel(m.target)),
    compare = against || (current ? job(db, current).release : null);
  const a = compare ? getManifest(db, compare) : null;
  const keys = a ? changes(a.rows, m.rows) : m.changes;
  const files = m.upload;
  const delta = Object.keys(files).filter(
    (f) => !a || files[f].hash !== a.upload[f]?.hash,
  );
  const removed = Object.keys(a?.upload || {}).filter((f) => !files[f]);
  const details = keys.map((k) => {
    const values = db.history(k.key);
    const from = values.find((x) => x.rev === k.from)?.data || {},
      to = values.find((x) => x.rev === k.to)?.data || {};
    const fields = Array.from(
      new Set([...Object.keys(from), ...Object.keys(to)]),
    ).filter((n) => JSON.stringify(from[n]) !== JSON.stringify(to[n]));
    return {
      ...k,
      fields: fields
        .filter((n) => !["hash", "webHash"].includes(n))
        .map((n) => ({
          name: n,
          before: JSON.stringify(from[n] ?? null).slice(0, 800),
          after: JSON.stringify(to[n] ?? null).slice(0, 800),
        })),
    };
  });
  const affected = new Set(keys.map((k) => k.key));
  const pages = new Set(keys.map((k) => k.page));
  for (const e of m.edges)
    if (affected.has(e.target)) {
      const linked = m.rows.find((x) => x.key === e.source);
      if (linked) pages.add(linked.page);
    }
  return {
    before: a ? describe(db, a) : null,
    after: describe(db, m),
    details,
    pages: [...pages],
    added: m.routes.filter((p) => !a?.routes.includes(p)),
    removed: a?.routes.filter((p) => !m.routes.includes(p)) || [],
    beforeOrder: a?.featured || [],
    order: m.featured,
    delta,
    removedFiles: removed,
    largest: Object.entries(files)
      .sort((a, b) => b[1].bytes - a[1].bytes)
      .slice(0, 6),
    warnings: m.warnings,
    unused: m.unused,
    checks: m.checks,
    files: Object.entries(files),
    withdrawals: m.withdrawals,
  };
}
export async function publishAction(
  db: Store,
  value: unknown,
  wait = false,
  services: LiveServices = live,
) {
  const c = command.parse(value);
  if (c.op === "status") return statusPage(db);
  if (c.op === "reviewLive") return previewLive(db, services);
  if (
    (c.op === "goLive" || c.op === "checkLive") &&
    services === live &&
    process.env.STUDIO_OFFLINE === "1"
  )
    throw Error("Production disabled in review");
  if (c.op === "goLive" || c.op === "checkLive") {
    if (c.op === "checkLive") {
      const prior = job(db, c.job);
      if (prior.target !== liveChannel || !prior.deployment || prior.verified)
        throw Error("Select an unverified production attempt.");
      const saved = receipt.parse(db.setting("production-" + prior.id));
      if (saved.sha !== prior.deployment || saved.release !== prior.release)
        throw Error("Mismatched deployment receipt.");
    }
    const reservation = reserve(
      db,
      c.request,
      c.op,
      liveChannel,
      null,
      "Validating",
    );
    return background(
      db,
      reservation,
      (key) =>
        publishLive(
          db,
          key,
          c.op === "goLive"
            ? { fingerprint: c.fingerprint }
            : { previous: c.job },
          services,
          (state, text) => note(db, key, state, text),
          () => checkCancel(key),
        ),
      wait,
    );
  }
  if (c.op === "prepare") {
    const dest = target(db, c.environment, c.simulation);
    return background(
      db,
      reserve(db, c.request, "prepare", channel(dest), null, "Preparing"),
      async (key) => {
        const m = await prepare(db, dest, (text) => {
          checkCancel(key);
          note(db, key, "Preparing", text);
        });
        checkCancel(key);
        db.db.prepare("UPDATE jobs SET release=? WHERE id=?").run(m.id, key);
        note(
          db,
          key,
          "Ready to deploy",
          "Verified local build. Inspect and approve this package.",
        );
      },
      wait,
    );
  }
  if (c.op === "cancel") {
    const x = job(db, c.job);
    if (!["Preparing", "Validating"].includes(x.state) || x.pid !== process.pid)
      throw Error("Cancellation is unavailable after handoff");
    cancel.add(x.id);
    return true;
  }
  if (c.op === "inspect")
    return compare(db, getManifest(db, c.release), c.against);
  if (c.op === "check") return describe(db, validate(db, c.release, true));
  if (c.op === "preflight") {
    const m = validate(db, c.release);
    await provider(db, m).inspect(m);
    return describe(db, m);
  }
  if (c.op === "approve") {
    const m = validate(db, c.release);
    if (m.digest !== c.digest || db.setting("archived-" + m.id))
      throw Error("Release changed. Prepare again.");
    db.db
      .prepare("INSERT OR REPLACE INTO signoffs VALUES(?,?,?)")
      .run(m.id, m.digest, now());
    db.log("Candidate approved", m.id);
    return true;
  }
  if (c.op === "archive") {
    const m = getManifest(db, c.release);
    if (
      db.db
        .prepare(
          "SELECT 1 FROM channels JOIN jobs ON job=jobs.id WHERE release=?",
        )
        .get(m.id)
    )
      throw Error("Active release cannot be archived");
    db.put("archived-" + m.id, true);
    return true;
  }
  const prior = "job" in c ? job(db, c.job) : undefined;
  if (prior?.target === liveChannel)
    throw Error("Production history only supports deployment checks.");
  const m = getManifest(
    db,
    c.op === "publish" ? c.release : id.parse(prior?.release),
  );
  if (c.op === "phone") {
    if (!prior?.verified || !prior.url || m.target.provider !== "vercel")
      throw Error("A verified hosted URL is required");
    const g = permission(db, m.target.environment);
    if (
      !g ||
      g.project !== m.target.project ||
      g.host !== m.target.host ||
      g.team !== m.target.team
    )
      throw Error("Hosted access is disabled");
    const url =
      m.target.environment === "review"
        ? deploymentHost(m.target, new URL(prior.url).hostname, g.scope)
        : "https://" + g.host;
    if (m.target.environment === "review" && url !== prior.url)
      throw Error("Unsafe QR address");
    return { image: await toDataURL(url, { width: 250, margin: 3 }), url };
  }
  const restoring = c.op === "restore";
  if (prior && prior.target !== channel(m.target))
    throw Error("Deployment history target mismatch");
  if (
    c.op === "reconcile" &&
    (!prior ||
      !["Interrupted", "Awaiting reconciliation"].includes(prior.state))
  )
    throw Error("Reconcile only an unresolved attempt");
  if (c.op === "publish" && c.digest !== m.digest)
    throw Error("Approval does not match the selected release");
  signed(db, m);
  if (restoring && (!prior?.verified || prior.target !== channel(m.target)))
    throw Error("Only a verified release can be restored");
  if (
    restoring &&
    m.target.environment === "beta" &&
    m.target.provider === "vercel"
  )
    throw Error(
      "A public rollback needs separate approval. Prepare a corrective release.",
    );
  if (c.op === "verify" && (!prior?.deployment || !prior.url))
    throw Error("Reconcile the provider first");
  if (c.op === "reconcile" && !prior?.attempt)
    throw Error("Missing original operation");
  const api = provider(db, m);
  const ticket = reserve(
    db,
    c.request,
    c.op,
    channel(m.target),
    m.id,
    restoring ? "Rollback requested" : "Validating",
    prior?.attempt || undefined,
  );
  return background(
    db,
    ticket,
    async (key) => {
      const check = () => {
        checkCancel(key);
        signed(db, m);
        validate(
          db,
          m.id,
          restoring || (c.op === "verify" && Boolean(prior?.verified)),
        );
      };
      check();
      let existing: Deployment | undefined;
      if (prior?.deployment && prior.url && c.op !== "reconcile") {
        existing = { id: prior.deployment, url: prior.url, ready: true };
        if (m.target.provider === "simulation")
          await startListener(
            db,
            m.id,
            Number(new URL(existing.url).port),
            m.target.environment,
            restoring || (c.op === "verify" && Boolean(prior.verified)),
          );
      }
      const result = await deliver(
        m,
        ticket.row.attempt!,
        api,
        (state, d) =>
          note(
            db,
            key,
            state,
            state === "Verifying"
              ? "Checking marker, pages, privacy, assets and redirects"
              : state,
            d,
          ),
        check,
        existing,
        c.op === "reconcile",
      );
      db.tx(() => {
        const label =
          (m.target.provider === "simulation" ? "Simulated " : "Verified ") +
          (m.target.environment === "review"
            ? "private review"
            : m.target.environment === "beta"
              ? "public beta"
              : "local candidate");
        note(
          db,
          key,
          restoring ? "Rolled back" : label,
          result.count + " checks passed · " + label,
          result.d,
        );
        db.db.prepare("UPDATE jobs SET verified=? WHERE id=?").run(now(), key);
        // Rechecking a historical link must not undo a newer selection.
        const previous = active(db, channel(m.target));
        if (
          c.op === "publish" ||
          restoring ||
          !previous ||
          job(db, previous).release === m.id ||
          (!prior?.verified &&
            previous === prior?.previous &&
            prior?.operation === "publish")
        )
          db.db
            .prepare("INSERT OR REPLACE INTO channels VALUES(?,?)")
            .run(channel(m.target), key);
        db.log(restoring ? "Restored verified selection" : label, m.id);
      });
    },
    wait,
  );
}
