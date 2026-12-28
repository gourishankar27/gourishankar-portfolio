import { useEffect, useState } from "react";
import { api, type View } from "./api";
import type { Props } from "./workspace";
import { label } from "../model";
import { privateUrl } from "./review";
type Reminder = View["queue"][number];
function Decision({
  item,
  refresh,
  notify,
}: Pick<Props, "refresh" | "notify"> & { item: Reminder }) {
  const [status, select] = useState<string>(
    item.decision?.status || "Deferred",
  );
  const [reason, write] = useState(item.decision?.reason || "");
  const alt = item.note.includes("alt text");
  return (
    <div className="reminder">
      <h3>{item.note}</h3>
      <p>
        {alt
          ? "Check the image in context. Add meaningful alternative text and describe the finding beside technical figures. Mark decorative only with a reason."
          : item.note === "Review the source date"
            ? "Enter the actual publication date in the editor if known. Record today’s review separately."
            : "Check static references, Markdown, figures and embedded PDF use. Keep unresolved files in the library."}
      </p>
      {item.previous && (
        <p>
          Reopened after a change · previous decision {item.previous.status} ·{" "}
          {item.previous.reason}
        </p>
      )}
      {item.decision && (
        <p>
          Reviewed {item.decision.reviewed.slice(0, 10)} ·{" "}
          {item.decision.status} · {item.decision.reason}
        </p>
      )}
      <div className="actions">
        <label>
          Owner decision
          <select value={status} onChange={(e) => select(e.target.value)}>
            {[
              "Deferred",
              "Unknown",
              "Resolved",
              ...(alt ? ["Decorative"] : []),
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="grow">
          Reason
          <input
            maxLength={600}
            value={reason}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <button
          disabled={reason.trim().length < 2}
          onClick={async () => {
            try {
              await api("reviewDecision", {
                decision: { id: item.id, token: item.token, status, reason },
              });
              await refresh();
              notify("Private review saved");
            } catch (e) {
              notify((e as Error).message);
            }
          }}
        >
          Record decision
        </button>
      </div>
    </div>
  );
}
export function ReviewQueue({ view, refresh, notify, id }: Props) {
  const keys = Array.from(new Set(view.queue.map((x) => x.key)));
  const [filter, select] = useState(location.hash.split("/")[2] || "All");
  useEffect(() => {
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, [id]);
  return (
    <section className="card queue">
      <span className="eyebrow">{view.profile}</span>
      <h1>Review queue</h1>
      <p>
        {view.queue.length} reminders across {keys.length} records ·{" "}
        {view.queue.filter((x) => !x.decision).length} open. Decisions stay
        private. They cannot grant distribution rights or remove files.
      </p>
      {view.missing.length > 0 && (
        <h2>Working records requiring verification</h2>
      )}
      {view.missing.map((x) => (
        <p className="notice" key={x}>
          {view.docs.some((d) => d.key === x.split(" · ")[0]) ? (
            <a href={"#" + x.split(" · ")[0].replace(":", "/") + "/review"}>
              {x} ↗
            </a>
          ) : (
            x
          )}
        </p>
      ))}
      <div className="actions">
        {["All", "Open", "Deferred", "Unknown", "Resolved", "Decorative"].map(
          (x) => (
            <button
              key={x}
              className={filter === x ? "primary" : ""}
              onClick={() => select(x)}
            >
              {x}
            </button>
          ),
        )}
      </div>
      {keys.map((k) => {
        const d = view.docs.find((d) => d.key === k)!;
        const reminders = view.queue.filter(
          (x) =>
            x.key === k &&
            (filter === "All" || (x.decision?.status || "Open") === filter),
        );
        if (!reminders.length) return null;
        const { pages, possible, uses, refs } = reminders[0],
          media = d.kind === "media";
        const src = media ? "/api/media/" + d.id : String(d.data.source || "");
        return (
          <details className="card" key={k} id={k} open={id === k}>
            <summary>
              {label(d)} · {reminders.length} ·{" "}
              {reminders.map((r) => r.decision?.status || "Open").join(" / ")}
            </summary>
            <p>
              {media
                ? String(d.data.path)
                : "Source date · " + String(d.data.date || "Unknown")}
            </p>
            <div className="actions">
              <a
                className="btn"
                href={"#" + d.kind + "/" + d.id + "/review/" + filter}
              >
                Open editor
              </a>
              {src && (
                <a
                  href={
                    src.startsWith("/") && !media
                      ? privateUrl(view.preview, src, "approved")
                      : src
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  Inspect source ↗
                </a>
              )}
            </div>
            <p>
              Affected views · {pages.length ? "" : "No confirmed public use"}
            </p>
            <div className="actions">
              {pages.map((path) => (
                <a
                  href={privateUrl(view.preview, path)}
                  key={path}
                  target="_blank"
                  rel="noreferrer"
                >
                  {path} ↗
                </a>
              ))}
            </div>
            {media && (
              <>
                <p>
                  Static references ·{" "}
                  {uses.join(", ") || "No literal path found"}. Markdown and
                  figures · {refs.join(", ") || "No direct reference"}. Check
                  generated paths and PDF contents manually.
                </p>
                <div className="actions">
                  {possible && (
                    <a
                      href={privateUrl(view.preview, possible)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Possible case study ↗
                    </a>
                  )}
                  {view.approved
                    .filter((r) => r.kind === "resume")
                    .map((r) => (
                      <a
                        key={r.id}
                        href={"/api/media/" + r.data.asset}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Inspect {r.id} PDF ↗
                      </a>
                    ))}
                </div>
              </>
            )}
            {reminders.map((item) => (
              <Decision key={item.token} {...{ item, refresh, notify }} />
            ))}
          </details>
        );
      })}
    </section>
  );
}
