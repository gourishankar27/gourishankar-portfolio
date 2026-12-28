/* eslint-disable @next/next/no-img-element -- locally generated URL-only QR */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  PackageCheck,
  ShieldCheck,
  Laptop,
  LockKeyhole,
  Globe,
  ArrowUpRight,
  ArrowRight,
  RotateCcw,
  Copy,
  QrCode,
  Layers,
  Check,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { LivePublish } from "./live-publish";
import { api, size, stamp } from "./api";
import type { Props } from "./workspace";
import type { compare, statusPage } from "../publish/jobs";
import type { Destination } from "../publish/package";
type Snapshot = ReturnType<typeof statusPage>;
type Comparison = ReturnType<typeof compare>;
type Entry = Snapshot["queue"][number];
const send = (op: string, fields: object = {}) =>
  api("publisher", { payload: { op, ...fields } });
const labels = {
  local: "Local candidate",
  review: "Protected review",
  beta: "Public beta",
};
const short = (s: string) => s.slice(0, 8);
const summary = (s: string) => s.replaceAll("-", " ");
export function Publisher({ notify, refresh }: Props) {
  const [data, set] = useState<Snapshot>(),
    [view, select] = useState("Prepare"),
    [id, pick] = useState(""),
    [against, prior] = useState(""),
    [report, show] = useState<Comparison>(),
    [busy, block] = useState(false),
    [env, change] = useState<Destination>("local"),
    [sim, simulate] = useState(true),
    [notice, message] = useState(""),
    [qr, code] = useState<{ url: string; image: string }>();
  const reload = useCallback(async () => {
    const value: Snapshot = await send("status");
    set(value);
    return value;
  }, []);
  useEffect(() => {
    let alive = true;
    let tick: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const s = await reload();
        if (alive) tick = setTimeout(poll, s.busy ? 1200 : 8000);
      } catch {
        if (alive) notify("Unlock Studio to reload publishing history.");
      }
    }
    void poll();
    return () => {
      alive = false;
      clearTimeout(tick);
    };
  }, [reload, notify]);
  // The release can finish after the initiating request has already returned.
  // Refresh the editor's published revision badges when a job becomes live.
  const lastLive = useRef<string>("");
  const liveJob = data?.channels.find((c) =>
    c.target.startsWith("github/production/"),
  )?.job;
  useEffect(() => {
    if (liveJob && lastLive.current !== liveJob) {
      lastLive.current = liveJob;
      void refresh();
    }
  }, [liveJob, refresh]);
  const versions = data?.versions || [],
    chosen = versions.find((v) => v.id === id) || versions[0],
    selected = chosen?.id;
  useEffect(() => {
    let live = true;
    if (view === "Compare" && selected)
      send("inspect", { release: selected, ...(against ? { against } : {}) })
        .then((x) => {
          if (live) show(x);
        })
        .catch((e) => notify(e.message));
    return () => {
      live = false;
    };
  }, [view, selected, against, notify]);
  if (!data) return <div role="status">Checking the release library…</div>;
  const locked = busy || data.busy,
    current = data.queue[0],
    host = data.grants.find((g) => g?.environment === env);
  const betaBlocked =
    chosen?.target.environment === "beta" &&
    chosen.target.provider === "vercel" &&
    !data.grants.some(
      (g) => g?.environment === "beta" && g.digest === chosen.digest,
    );
  const blocked = env !== "local" && !sim && !host;
  function tab(name: string) {
    select(name);
    message("");
    code(undefined);
  }
  function choose(release: string) {
    pick(release);
    prior("");
    show(undefined);
    tab("Compare");
  }
  async function run(op: string, fields: object = {}, confirmation = "") {
    if (busy || (confirmation && !confirm(confirmation))) return;
    block(true);
    message("");
    notify("");
    try {
      const res = await send(op, {
        ...([
          "prepare",
          "verify",
          "restore",
          "publish",
          "reconcile",
          "goLive",
          "checkLive",
        ].includes(op)
          ? { request: crypto.randomUUID() }
          : {}),
        ...fields,
      });
      if (op === "phone") code(res);
      if (op === "check" || op === "preflight")
        message(
          "Validation passed · " + res.files + " files · " + short(res.digest),
        );
      if (op === "approve")
        message(
          "Approved this package only. Publishing requires another action.",
        );
      if (op === "archive")
        message("Archived locally. History and files remain available.");
      if (op === "prepare") {
        pick("");
        prior("");
        show(undefined);
      }
      if (
        [
          "publish",
          "restore",
          "verify",
          "reconcile",
          "goLive",
          "checkLive",
        ].includes(op)
      )
        tab("History");
      await reload();
      await refresh();
    } catch (e) {
      notify((e as Error).message);
    } finally {
      block(false);
    }
  }
  function open(j: Entry) {
    if (!j.url) return;
    if (!j.target.startsWith("simulation/review")) {
      window.open(j.url, "_blank", "noopener,noreferrer");
      return;
    }
    const target = window.open("about:blank", "_blank");
    api("openRehearsal", { job: j.id })
      .then((url) => {
        if (target) {
          target.opener = null;
          target.location.replace(url);
        }
      })
      .catch((e) => {
        target?.close();
        notify(e.message);
      });
  }
  const active = data.channels
    .map((c) => data.queue.find((j) => j.id === c.job))
    .filter((j): j is Entry => Boolean(j));
  const tabs = ["Prepare", "Compare", "History", "Targets"];
  return (
    <div className="desk stack">
      <section className="deskTitle">
        <span className="eyebrow">NIGHT SKY / DELIVERY</span>
        <div className="actions">
          <h1 className="grow">Publication manager</h1>
          <button
            aria-label="Refresh release history"
            onClick={() => void reload()}
          >
            <RefreshCw /> Refresh
          </button>
        </div>
        <p>
          Publish approved content to your live site or prepare a separate local
          rehearsal.
        </p>
        <div className="deskTabs">
          {tabs.map((x) => (
            <button key={x} aria-pressed={view === x} onClick={() => tab(x)}>
              {x}
            </button>
          ))}
        </div>
      </section>
      <LivePublish locked={locked} run={run} data={data} />
      {notice && (
        <p className="passNote" role="status">
          <Check />
          {notice}
        </p>
      )}
      {current && (
        <section
          role="status"
          className={
            "jobLine " +
            (/failed|stopped|Check deployment/i.test(current.state)
              ? "problem"
              : "")
          }
        >
          <span className="dot4" />
          <div className="grow">
            <strong>{current.state}</strong>
            <p>{current.detail}</p>
          </div>
          {data.busy && <progress aria-label="Publication in progress" />}
          {["Preparing", "Validating"].includes(current.state) && (
            <button onClick={() => run("cancel", { job: current.id })}>
              Cancel safely
            </button>
          )}
          {current.release && !data.busy && (
            <button onClick={() => choose(current.release!)}>
              Inspect <ChevronRight />
            </button>
          )}
        </section>
      )}
      {view === "Prepare" && (
        <>
          <section className="hero4">
            <div>
              <span className="eyebrow">OPTIONAL PREVIEW</span>
              <h2>Rehearse a release</h2>
              <p>
                Build a separate copy for review. You can publish directly from
                the production panel above.
              </p>
            </div>
            <div className="seal4" aria-hidden>
              <PackageCheck />
            </div>
            <div className="grid4">
              {(["local", "review", "beta"] as Destination[]).map((v, i) => {
                const Icon = [Laptop, LockKeyhole, Globe][i];
                return (
                  <button
                    key={v}
                    aria-pressed={env === v}
                    onClick={() => {
                      change(v);
                      simulate(true);
                    }}
                  >
                    <Icon />
                    <strong>{labels[v]}</strong>
                    <small>
                      {i === 0
                        ? "On this device"
                        : i === 1
                          ? "Sign-in required"
                          : "Separate approval"}
                    </small>
                  </button>
                );
              })}
            </div>
            {env !== "local" && (
              <label className="check4">
                <input
                  type="checkbox"
                  checked={sim}
                  disabled={!host}
                  onChange={(e) => simulate(e.target.checked)}
                />
                Simulate locally · no upload
              </label>
            )}
            <div className="actions">
              <span className="grow">
                {env === "local"
                  ? "Preview on this computer"
                  : sim
                    ? "Local rehearsal only"
                    : host?.host}
              </span>
              <button
                className="primary"
                disabled={locked || blocked}
                onClick={() =>
                  run(
                    "prepare",
                    { environment: env, simulation: sim },
                    "Build a new local package for " +
                      labels[env] +
                      "? No upload will occur.",
                  )
                }
              >
                Prepare release <ArrowRight />
              </button>
            </div>
          </section>
          <div className="pair">
            <section className="card">
              <h2>Content review</h2>
              <p>
                {data.diff.changes.length} approval changes ·{" "}
                {data.diff.pending.length} working revisions excluded
              </p>
              <details>
                <summary>
                  {data.diff.warnings.length} warnings ·{" "}
                  {data.diff.errors.length} errors
                </summary>
                {[...data.diff.errors, ...data.diff.warnings].map((x, i) => (
                  <p key={i}>{x}</p>
                ))}
              </details>
              <a href="#health">Review content health →</a>
            </section>
            <section className="card">
              <h2>Verified selections</h2>
              {!active.length && (
                <p>
                  No verified publication yet. A local build is ready for
                  inspection after validation.
                </p>
              )}
              {active.map((j) => (
                <button key={j.id} onClick={() => open(j)}>
                  {j.target.split("/").slice(0, 2).join(" · ")} <ArrowUpRight />
                </button>
              ))}
            </section>
          </div>
          <section className="card">
            <div className="actions">
              <h2 className="grow">Release library</h2>
              <span>{versions.length} packages</span>
            </div>
            {versions.map((v) => (
              <button key={v.id} className="file4" onClick={() => choose(v.id)}>
                <Layers />
                <span className="grow">
                  <strong>
                    Release {v.version} · {labels[v.target.environment]}
                  </strong>
                  <small>
                    {v.target.provider} / {stamp(v.created)} / {v.files} files /{" "}
                    {size(v.size)}
                  </small>
                </span>
                <span>
                  {v.archived ? "Archived" : v.signed ? "Approved" : "Inspect"}
                </span>
                <ChevronRight />
              </button>
            ))}
          </section>
        </>
      )}
      {view === "Compare" &&
        (!chosen ? (
          <p>Prepare a package first.</p>
        ) : (
          <>
            <section className="card stack">
              <div className="pair">
                <label>
                  Current or previous release
                  <select
                    value={against}
                    onChange={(e) => prior(e.target.value)}
                  >
                    <option value="">Verified selection or baseline</option>
                    {versions
                      .filter((v) => v.id !== chosen.id)
                      .map((v) => (
                        <option key={v.id} value={v.id}>
                          Release {v.version} · {labels[v.target.environment]}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  Proposed release
                  <select
                    value={chosen.id}
                    onChange={(e) => choose(e.target.value)}
                  >
                    {versions.map((v) => (
                      <option key={v.id} value={v.id}>
                        Release {v.version} · {labels[v.target.environment]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="actions">
                <span className="eyebrow grow">
                  R{chosen.version} / {chosen.target.provider} /{" "}
                  {chosen.target.host}
                </span>
                <button
                  disabled={locked || !chosen.available}
                  onClick={() => run("check", { release: chosen.id })}
                >
                  <ShieldCheck />
                  Validate package
                </button>
              </div>
              <div className="numbers">
                {Object.entries({
                  Pages: chosen.pages,
                  Files: chosen.files,
                  "Approved records": chosen.records,
                  "Upload size": size(chosen.size),
                }).map(([k, v]) => (
                  <div className="card" key={k}>
                    {k}
                    <b>{v}</b>
                  </div>
                ))}
              </div>
              <p>
                {chosen.checks} build checks · Git {short(chosen.commit)} ·
                Content {short(chosen.revision)}
              </p>
              <small>
                Release {chosen.id}
                <br />
                SHA-256 {chosen.digest}
              </small>
            </section>
            {report && report.after.id === chosen.id && (
              <>
                <section className="card stack">
                  <h2>{report.details.length} changed records</h2>
                  <div className="pair">
                    {[report.beforeOrder, report.order].map((a, i) => (
                      <div className="slots4" key={i}>
                        <span className="eyebrow">
                          {i ? "PROPOSED HOME" : "PREVIOUS HOME"}
                        </span>
                        {a.length ? (
                          a.map((x, index) => (
                            <p key={x}>
                              <b>{index + 1}</b>
                              {summary(x)}
                            </p>
                          ))
                        ) : (
                          <p>First package in this channel</p>
                        )}
                      </div>
                    ))}
                  </div>
                  {report.details.map((d) => (
                    <details key={d.key}>
                      <summary>
                        {d.action} · {d.key} · {d.page}
                      </summary>
                      {d.fields.map((f) => (
                        <div key={f.name}>
                          <strong>{f.name}</strong>
                          <div className="pair">
                            <pre tabIndex={0}>{f.before}</pre>
                            <pre tabIndex={0}>{f.after}</pre>
                          </div>
                        </div>
                      ))}
                    </details>
                  ))}
                  {Object.entries({
                    "Affected pages": report.pages,
                    "New pages": report.added,
                    "Removed pages": report.removed,
                    "Changed files": report.delta,
                    "Removed files": report.removedFiles,
                    "Unused files excluded": report.unused,
                    "Review warnings": report.warnings,
                  }).map(([title, rows]) => (
                    <details key={title}>
                      <summary>
                        {title} · {rows.length}
                      </summary>
                      {rows.map((x, i) => (
                        <p key={i}>{x}</p>
                      ))}
                    </details>
                  ))}
                  <details>
                    <summary>Largest assets</summary>
                    {report.largest.map(([path, v]) => (
                      <p key={path}>
                        {size(v.bytes)} · {path}
                      </p>
                    ))}
                  </details>
                  <details>
                    <summary>Exact upload inventory</summary>
                    {report.files.map(([f, v]) => (
                      <p key={f}>
                        {f} · {v.bytes} B<br />
                        <small>{v.hash}</small>
                      </p>
                    ))}
                  </details>
                </section>
                <section className="card stack">
                  <h2>Approval & publication</h2>
                  <p>
                    {chosen.target.provider === "simulation"
                      ? "This operation stays on your computer."
                      : "Only the pinned project receives this package."}{" "}
                    Verify measurement scope, file rights, addresses and
                    withdrawals before approving.
                  </p>
                  <div className="actions">
                    <button
                      disabled={locked || chosen.archived || !chosen.available}
                      onClick={() => run("preflight", { release: chosen.id })}
                    >
                      Check destination
                    </button>
                    {!chosen.signed ? (
                      <button
                        className="primary"
                        disabled={
                          locked || chosen.archived || !chosen.available
                        }
                        onClick={() =>
                          run(
                            "approve",
                            {
                              release: chosen.id,
                              digest: chosen.digest,
                              reviewed: true,
                            },
                            "I reviewed the evidence, rights, removals and exact destination for release " +
                              chosen.version +
                              ". Approve only these bytes?",
                          )
                        }
                      >
                        Approve package
                      </button>
                    ) : (
                      <button
                        className="primary"
                        disabled={
                          locked ||
                          chosen.archived ||
                          !chosen.available ||
                          betaBlocked
                        }
                        onClick={() =>
                          run(
                            "publish",
                            {
                              release: chosen.id,
                              digest: chosen.digest,
                              confirmed: true,
                            },
                            "Confirm " +
                              chosen.target.provider +
                              " · " +
                              labels[chosen.target.environment] +
                              " · " +
                              chosen.target.host +
                              " · R" +
                              chosen.version +
                              "?",
                          )
                        }
                      >
                        {chosen.target.provider === "simulation"
                          ? chosen.target.environment === "local"
                            ? "Run local candidate"
                            : "Simulate " +
                              labels[chosen.target.environment].toLowerCase()
                          : chosen.target.environment === "beta"
                            ? betaBlocked
                              ? "Awaiting beta approval"
                              : "Publish public beta"
                            : "Publish to private review"}
                      </button>
                    )}
                    <button
                      disabled={locked || chosen.archived}
                      onClick={() =>
                        run(
                          "archive",
                          { release: chosen.id, confirmed: true },
                          "Archive this package? Its history stays available.",
                        )
                      }
                    >
                      Archive
                    </button>
                  </div>
                </section>
              </>
            )}
          </>
        ))}
      {view === "History" && (
        <section className="card stack">
          <h2>Publication history</h2>
          {qr && (
            <div>
              <img alt="Verified deployment address" src={qr.image} />
              <p>{qr.url}</p>
            </div>
          )}
          {!data.queue.length && <p>No publication attempts yet.</p>}
          {data.queue.map((j) => (
            <article className="history4" key={j.id}>
              <div className="actions">
                <b className="grow">{j.state}</b>
                <small>{stamp(j.started)}</small>
              </div>
              <p>{j.detail}</p>
              <small>
                {j.target} · {j.operation} · {short(j.id)}
                <br />
                {j.release} {j.verified && " · verified " + stamp(j.verified)}
                <br />
                {j.deployment}
              </small>
              {j.url && <p>{j.url}</p>}
              <div className="actions">
                {j.release && (
                  <button onClick={() => choose(j.release!)}>Inspect</button>
                )}
                {j.url && j.verified && (
                  <>
                    <button onClick={() => open(j)}>
                      Open <ArrowUpRight />
                    </button>
                    <button
                      onClick={() =>
                        navigator.clipboard
                          .writeText(j.url!)
                          .then(() => message("Address copied."))
                      }
                    >
                      <Copy />
                      Copy URL
                    </button>
                    {j.target.startsWith("vercel/") && (
                      <button onClick={() => run("phone", { job: j.id })}>
                        <QrCode />
                        Open on phone
                      </button>
                    )}
                  </>
                )}
                {j.target.startsWith("github/") && j.deployment && (
                  <>
                    <a
                      className="btn"
                      target="_blank"
                      rel="noreferrer"
                      href={
                        "https://github.com/gourishankar27/gourishankar-portfolio/commit/" +
                        j.deployment
                      }
                    >
                      GitHub commit <ArrowUpRight />
                    </a>
                    {data.productionLinks[j.id] && (
                      <a
                        className="btn"
                        target="_blank"
                        rel="noreferrer"
                        href={data.productionLinks[j.id]}
                      >
                        Vercel deployment <ArrowUpRight />
                      </a>
                    )}
                    {!j.verified && (
                      <button
                        disabled={locked}
                        onClick={() => run("checkLive", { job: j.id })}
                      >
                        Verify without pushing
                      </button>
                    )}
                  </>
                )}
                {!j.target.startsWith("github/") && j.deployment && (
                  <button
                    disabled={locked}
                    onClick={() => run("verify", { job: j.id })}
                  >
                    Verify
                  </button>
                )}
                {!j.target.startsWith("github/") &&
                  j.verified &&
                  !active.some((a) => a.id === j.id) && (
                    <button
                      disabled={locked}
                      onClick={() =>
                        run(
                          "restore",
                          { job: j.id, confirmed: true },
                          "Recheck withdrawals and restore this verified selection? This does not undo public downloads.",
                        )
                      }
                    >
                      <RotateCcw />
                      Restore previous version
                    </button>
                  )}
                {!j.target.startsWith("github/") &&
                  ["Interrupted", "Awaiting reconciliation"].includes(
                    j.state,
                  ) &&
                  j.release && (
                    <button
                      disabled={locked}
                      onClick={() => run("reconcile", { job: j.id })}
                    >
                      Reconcile
                    </button>
                  )}
              </div>
            </article>
          ))}
        </section>
      )}
      {view === "Targets" && (
        <section className="card stack">
          <span className="eyebrow">SERVER ALLOWLIST</span>
          <h2>Deployment destinations</h2>
          <p>
            Production is pinned to gourishankar27/gourishankar-portfolio on
            master. Separate preview and beta projects require their own
            authorization.
          </p>
          {Object.entries(labels).map(([k, label]) => (
            <article className="history4" key={k}>
              <strong>{label}</strong>
              <p>
                {k === "local"
                  ? "localhost:3402 · loopback only"
                  : data.grants.find((g) => g?.environment === k)?.host ||
                    "Awaiting authorization · simulation available"}
              </p>
            </article>
          ))}
          <h2>Protection requirements</h2>
          <p>
            Only approved project IDs with verified domain assignments,
            protection, capacity and reviewed content can receive uploads. A
            signed-out visitor must be denied on private review.
          </p>
          <button disabled>
            Public beta locked until separate authorization
          </button>
        </section>
      )}
    </div>
  );
}
export function DeliveryHealth() {
  const [report, set] = useState<Snapshot>();
  useEffect(() => {
    void send("status")
      .then(set)
      .catch(() => set(undefined));
  }, []);
  if (!report) return null;
  const last = report.versions[0];
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 30);
  const recent = report.queue.filter((j) => j.started >= since.toISOString());
  const published = report.queue.find(
    (j) =>
      j.verified &&
      (j.target.startsWith("github/") ||
        (j.target.startsWith("vercel/") && j.operation === "publish")),
  );
  const selected = report.queue.find((j) =>
    report.channels.some((c) => c.job === j.id),
  );
  return (
    <section className="card stack">
      <h2>Release activity</h2>
      <p>
        {report.versions.length} validated packages ·{" "}
        {recent.filter((j) => j.operation === "prepare").length} builds and{" "}
        {
          recent.filter((j) => ["goLive", "publish"].includes(j.operation))
            .length
        }{" "}
        publish attempts in 30 days · {report.diff.warnings.length} pending
        warnings
      </p>
      <p>
        Last verified selection · {stamp(selected?.verified || undefined)} ·
        Last hosted publication{" "}
        {published?.verified ? stamp(published.verified) : "none"} · Latest
        package {last ? size(last.size) : "unavailable"}
      </p>
      <p>
        {report.quota
          ? (report.quota.at <
            new Date(since.getTime() + 29 * 86400000).toISOString()
              ? "Stale · measured on "
              : "Measured on ") + stamp(report.quota.at)
          : "Provider usage unknown · no active hosting connection"}
      </p>
      {report.quota?.rows.map((q) => (
        <p key={q.name}>
          {q.name} · {q.used.toFixed(2)} / {q.limit} {q.unit}
        </p>
      ))}
      <a href="#release">Inspect packages and publication history →</a>
    </section>
  );
}
