import { useEffect, useState } from "react";
import type { impact } from "../impact";
import { api, stamp } from "./api";
import type { Props } from "./workspace";
import { privateUrl } from "./review";
export function ReleaseReview({ view, notify }: Props) {
  const [plan, set] = useState<ReturnType<typeof impact>>(),
    [path, choose] = useState("/"),
    [stale, mark] = useState(false),
    [open, show] = useState(false);
  async function refresh() {
    try {
      const p = await api("impact");
      set(p);
      mark(false);
      choose(Object.keys(p.pages)[0] || "/");
    } catch (e) {
      notify((e as Error).message);
    }
  }
  useEffect(() => {
    if (!plan || stale) return;
    const timer = setInterval(
      () =>
        api("reviewKey")
          .then((key) => {
            if (key !== plan.token) mark(true);
          })
          .catch(() => mark(true)),
      4000,
    );
    return () => clearInterval(timer);
  }, [plan, stale]);
  return (
    <section className="card">
      <span className="eyebrow">
        {view.profile} ·{" "}
        {view.canPublish ? "Production review required" : "Publishing disabled"}
      </span>
      <div className="between">
        <h2>What will visitors see?</h2>
        <button onClick={refresh}>Refresh comparison</button>
      </div>
      <p>
        Backup verification · {stamp(view.backups[0]?.verified)} · Previous
        build · {stamp(view.releases[0]?.created)}
      </p>
      {stale ? (
        <p role="alert">
          Revisions changed. Refresh this comparison before confirming a
          release.
        </p>
      ) : (
        plan && (
          <>
            <p>
              {plan.excluded} working revisions excluded.{" "}
              {Object.keys(plan.pages).length
                ? "Check each affected page, then validate the whole approved selection."
                : "No approved changes. No publication needed."}{" "}
              If a deployment is pending, recheck its receipt in History.
            </p>
            {Object.entries(plan.pages).map(([page, changes]) => (
              <details key={page}>
                <summary>
                  {page} · {changes.length} changes
                </summary>
                {changes.map((c) => (
                  <div key={c.key}>
                    <strong>{c.key}</strong>
                    <div className="pair">
                      <div>
                        Last live<pre>{c.before}</pre>
                      </div>
                      <div>
                        Approved<pre>{c.after}</pre>
                      </div>
                    </div>
                    <p>{c.dependencies.join(" · ")}</p>
                  </div>
                ))}
              </details>
            ))}
            <div className="actions">
              <label>
                Compare page
                <select value={path} onChange={(e) => choose(e.target.value)}>
                  {[
                    ...new Set([
                      ...Object.keys(plan.pages),
                      "/",
                      "/projects",
                      "/work/ai",
                      "/work/robotics",
                      "/about",
                      "/journal",
                      "/publications",
                    ]),
                  ].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <button onClick={() => show(!open)}>
                {open ? "Hide previews" : "Show private comparison"}
              </button>
            </div>
            {open && (
              <div className="releaseViews">
                {["live", "approved", "draft"].map((mode, i) => {
                  const url = privateUrl(view.preview, path, mode),
                    label = [
                      "Last live content",
                      "Approved candidate",
                      "Private working preview",
                    ][i];
                  return (
                    <div key={mode}>
                      <a href={url} target="_blank" rel="noreferrer">
                        {label} ↗
                      </a>
                      <iframe key={plan.token + path} src={url} title={label} />
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )
      )}
    </section>
  );
}
export function Observations({ load }: { load: () => Promise<void> }) {
  const options = {
    "Search Console": ["Impressions", "Clicks"],
    Lighthouse: [
      "Performance score",
      "Local LCP (ms)",
      "Local CLS",
      "Local INP (ms)",
    ],
    Usability: [
      "Robotics task attempts",
      "Robotics within 30s",
      "AI task attempts",
      "AI within 30s",
      "Confused evidence types",
      "Usability misses",
    ],
  };
  const [source, pick] = useState<keyof typeof options>("Search Console"),
    [msg, tell] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        try {
          await api("report", {
            report: {
              source,
              date: form.get("date"),
              metric: form.get("metric"),
              value: Number(form.get("value")),
            },
          });
          await load();
          tell("Saved locally");
        } catch (e) {
          tell((e as Error).message);
        }
      }}
    >
      <div className="actions">
        <label>
          Source
          <select
            value={source}
            onChange={(e) => pick(e.target.value as keyof typeof options)}
          >
            {Object.keys(options).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Metric
          <select key={source} name="metric">
            {options[source].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" name="date" required />
        </label>
        <label>
          Value
          <input
            required
            type="number"
            min={0}
            step={source === "Lighthouse" ? "any" : 1}
            name="value"
          />
        </label>
        <button type="submit">Record observation</button>
      </div>
      <p role="status">{msg}</p>
    </form>
  );
}
