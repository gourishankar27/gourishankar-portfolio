import { useEffect, useEffectEvent, useState } from "react";
import { api, stamp, size } from "./api";
import { Form } from "./fields";
import type { Props } from "./workspace";
import type { Fields } from "../model";
import type { status } from "../operations";
import { Observations } from "./release-review";
import { DeliveryHealth } from "./publisher";
type Info = ReturnType<typeof status> & { models: string[] };
export function Operations({ view, page, refresh, notify }: Props) {
  const [info, set] = useState<Info>(),
    [result, show] = useState(""),
    [busy, lock] = useState(false),
    [limits, adjust] = useState<Fields>({}),
    [pass, protect] = useState("");
  async function load() {
    if (page === "system") {
      const x = await api("system");
      set(x);
      adjust(x.thresholds);
    }
  }
  const reload = useEffectEvent(() => {
    void load().catch((e) => notify(e.message));
  });
  useEffect(() => {
    queueMicrotask(() => reload());
  }, [page]);
  async function run(action: string, id = "") {
    if (
      action === "prepare" &&
      !confirm(
        "Build an isolated local candidate from approved revisions? This can take several minutes.",
      )
    )
      return;
    lock(true);
    show("");
    notify("");
    try {
      const data = await api(action, {
        id,
        ...(action === "encrypt" || action === "decrypt" ? { pass } : {}),
        ...(action === "limits" ? { limits } : {}),
      });
      show(JSON.stringify(data, null, 2));
      protect("");
      await refresh();
      await load();
    } catch (e) {
      notify((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const used = Number(limits.usage),
    percent = (used / Number(limits.cap)) * 100;
  const [today] = useState(() => Date.now());
  const stale =
    !limits.date || today - Date.parse(String(limits.date)) > 30 * 86400000;
  return (
    <div className="stack">
      {page === "backup" ? (
        <>
          <section className="card">
            <span className="eyebrow">PRIVATE STORAGE</span>
            <h1>Backup & recovery</h1>
            <p>
              Create a consistent snapshot with every original asset and saved
              revision. Rehearsals always use a new folder. No active records
              are replaced.
            </p>
            <button
              disabled={busy}
              className="primary"
              onClick={() => run("backup")}
            >
              Create verified backup
            </button>
            <label>
              Optional backup passphrase
              <input
                type="password"
                autoComplete="new-password"
                value={pass}
                onChange={(e) => protect(e.target.value)}
              />
            </label>
            <small>
              Use 14 or more characters. Store it separately. Encrypted exports
              go to the private backups folder. To recover on a new PC, place
              the original .gsbak file in that folder and reopen this workspace.
            </small>
          </section>
          <section className="card">
            <h2>Snapshots</h2>
            {!view.backups.length && <p>No snapshots yet.</p>}
            {view.backups.map((b) => (
              <article key={b.id}>
                <strong>
                  {stamp(b.verified)} · {size(b.size)}
                </strong>
                <p>{b.id}</p>
                <div className="actions">
                  <button onClick={() => run("verify", b.id)}>Verify</button>
                  <button onClick={() => run("recover", b.id)}>
                    Restore separate copy
                  </button>
                  <button
                    disabled={
                      busy ||
                      pass.length < 14 ||
                      view.encryptedCopies.includes(b.id)
                    }
                    onClick={() => run("encrypt", b.id)}
                  >
                    {view.encryptedCopies.includes(b.id)
                      ? "Encrypted copy available"
                      : "Export encrypted"}
                  </button>
                </div>
              </article>
            ))}
          </section>
          {view.encryptedCopies.length > 0 && (
            <section className="card">
              <h2>Encrypted copies on this computer</h2>
              <p>
                Enter the backup passphrase above to recover into a new folder.
              </p>
              {view.encryptedCopies.map((id) => (
                <article key={id}>
                  <p>{id}.gsbak</p>
                  <button
                    disabled={busy || !pass}
                    onClick={() => run("decrypt", id)}
                  >
                    Rehearse encrypted restore
                  </button>
                </article>
              ))}
            </section>
          )}
        </>
      ) : (
        info && (
          <>
            <section className="card">
              <span className="eyebrow">MEASURED ON THIS PC</span>
              <h1>System health</h1>
              <DeliveryHealth />
              <div className="numbers">
                {Object.entries({
                  "SQLite & WAL": info.database,
                  "Media objects": info.objects,
                  "Backup storage": info.backups,
                  "Release files": info.size,
                }).map(([k, v]) => (
                  <div className="card" key={k}>
                    {k}
                    <b>{size(v)}</b>
                  </div>
                ))}
              </div>
              <p>
                Approved web copies · {size(info.publicSize)} · Last build{" "}
                {stamp(String(info.last || ""))} · Validation{" "}
                {stamp(info.validation?.date)} · Verified backup{" "}
                {stamp(view.backups[0]?.verified)}
              </p>
              <p>Local retrieval · {info.search}</p>
              <p>
                Hosted integrations disabled · Local models{" "}
                {info.models.join(", ") || "offline"} · Additional monthly
                subscriptions $0
              </p>
              <details open>
                <summary>Largest assets</summary>
                {info.largest.map(([name, n]) => (
                  <div className="row" key={String(name)}>
                    <span className="grow">{String(name)}</span>
                    {size(Number(n))}
                  </div>
                ))}
              </details>
            </section>
            <section className="card">
              <h2>Transfer planning</h2>
              <p>
                Estimated{" "}
                {((Number(limits.visits) * Number(limits.mb)) / 1000).toFixed(
                  2,
                )}{" "}
                GB/month ·{" "}
                {used < 0
                  ? "Provider usage unknown"
                  : stale
                    ? "Stale manual entry · current usage unknown"
                    : "Manual usage " +
                      percent.toFixed(1) +
                      "% · " +
                      (percent >= Number(limits.critical)
                        ? "Critical"
                        : percent >= Number(limits.warn)
                          ? "Warning"
                          : "Below warning level")}
              </p>
              <small>
                Warn and critical are percentages. MB per visit and visit count
                are planning assumptions. Enter a GB cap, usage in GB (−1 if
                unknown) and YYYY-MM-DD measurement date.
              </small>
              <div className="pair">
                <Form data={limits} update={adjust} />
              </div>
              <button onClick={() => run("limits")}>Save thresholds</button>
            </section>
            <section className="card">
              <h2>Manual quality report</h2>
              <Observations load={load} />
              <p>
                Aggregate counts only. A visit does not establish a download.
              </p>
              {["Search Console", "Lighthouse", "Usability"].map((source) => (
                <details key={source}>
                  <summary>{source} history</summary>
                  {info.reports
                    .filter((r) => r.source === source)
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map((r, i) => (
                      <p key={i}>
                        {r.date} · {r.metric} · {r.value}
                      </p>
                    ))}
                </details>
              ))}
              <p>
                Import one local JSON observation with source (Lighthouse or
                Search Console), date, metric and numeric value.
              </p>
              <input
                aria-label="Local quality report"
                type="file"
                accept=".json"
                onChange={async (e) => {
                  try {
                    const f = e.target.files?.[0];
                    if (f && f.size < 10000) {
                      await api("report", {
                        report: JSON.parse(await f.text()),
                      });
                      await load();
                    }
                  } catch (err) {
                    notify((err as Error).message);
                  }
                }}
              />
              {info.report && (
                <pre tabIndex={0}>{JSON.stringify(info.report, null, 2)}</pre>
              )}
            </section>
          </>
        )
      )}
      {busy && <p role="status">Working locally…</p>}
      {result && (
        <section className="card">
          <h2>Operation result</h2>
          <pre tabIndex={0}>{result}</pre>
        </section>
      )}
    </div>
  );
}
