import { useState } from "react";
import { api, type View } from "./api";
import type { Doc, Fields } from "../model";
import { label } from "../model";
import { contrast } from "../quality";
import type { Props } from "./workspace";
const tasks = [
  "Improve writing",
  "Correct grammar",
  "Executive summary",
  "Explain to a recruiter",
  "Explain to an engineer",
  "Project description",
  "Article titles",
  "Article outline",
  "SEO description",
  "Suggest skill relationships",
  "Interview questions",
  "Find missing evidence",
  "Flag inconsistencies",
];
export function Writing({ view, refresh, notify }: Props) {
  const docs = view.docs.filter((d) =>
    Object.keys(d.data).some((k) =>
      ["intro", "summary", "description", "body", "bio", "answer"].includes(k),
    ),
  );
  const [key, choose] = useState(""),
    [field, select] = useState(""),
    [text, edit] = useState(""),
    [result, write] = useState(""),
    [model, set] = useState(""),
    [task, action] = useState(tasks[0]),
    [busy, wait] = useState(false),
    [models, list] = useState<string[]>([]);
  const d = docs.find((x) => x.key === key);
  async function suggest() {
    wait(true);
    try {
      write(await api("suggest", { request: { model, text, task } }));
      notify(
        "Check every statement against its source. No content has changed.",
      );
    } catch (e) {
      notify((e as Error).message);
    } finally {
      wait(false);
    }
  }
  return (
    <section className="card">
      <span className="eyebrow">LOCAL ONLY · OPTIONAL OLLAMA</span>
      <h1>Writing assistant</h1>
      <p>
        Connect only to the isolated local model on port 3315. No external
        fallback. The original and suggestion stay here until you choose a
        draft.
      </p>
      <div className="actions">
        <button
          onClick={async () => {
            const m = await api("models");
            list(m);
            set(m[0] || "");
            notify(
              m.length
                ? "Local model detected"
                : "Ollama unavailable. You can still edit manually.",
            );
          }}
        >
          Find local models
        </button>
        <span>{model ? "Ready · " + model : "Disconnected"}</span>
      </div>
      <div className="pair">
        <label>
          Source document
          <select
            value={key}
            onChange={(e) => {
              choose(e.target.value);
              select("");
              edit("");
              write("");
            }}
          >
            <option value="">Scratch text</option>
            {docs.map((x) => (
              <option value={x.key} key={x.key}>
                {x.kind} · {label(x)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Field
          <select
            value={field}
            onChange={(e) => {
              select(e.target.value);
              edit(String(d?.data[e.target.value] || ""));
              write("");
            }}
          >
            <option value="">Select text</option>
            {Object.keys(d?.data || {})
              .filter((k) =>
                [
                  "intro",
                  "description",
                  "summary",
                  "body",
                  "bio",
                  "answer",
                ].includes(k),
              )
              .map((k) => (
                <option key={k}>{k}</option>
              ))}
          </select>
        </label>
        <label>
          Action
          <select value={task} onChange={(e) => action(e.target.value)}>
            {tasks.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Model
          <select value={model} onChange={(e) => set(e.target.value)}>
            <option value="">Manual editing</option>
            {models.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Original
          <textarea
            rows={10}
            value={text}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <label>
          Suggestion · editable
          <textarea
            rows={10}
            value={result}
            onChange={(e) => write(e.target.value)}
          />
        </label>
      </div>
      <div className="actions">
        <button
          className="primary"
          disabled={!model || busy || !text}
          onClick={suggest}
        >
          {busy ? "Writing locally…" : "Request suggestion"}
        </button>
        <button disabled={!result} onClick={() => write("")}>
          Reject
        </button>
        <button
          disabled={!result}
          onClick={async () => {
            if (!d || !field) {
              edit(result);
              write("");
              return;
            }
            if (confirm("Save as a new private working revision?"))
              try {
                await api("save", {
                  key,
                  base: d.rev,
                  data: { ...d.data, [field]: result },
                  summary: "Accepted editorial suggestion",
                });
                await refresh();
                edit(result);
                write("");
                notify("Saved privately. Approval still required.");
              } catch (e) {
                notify((e as Error).message);
              }
          }}
        >
          {field ? "Accept into draft" : "Accept into scratch text"}
        </button>
      </div>
    </section>
  );
}
export function Console() {
  const [q, ask] = useState(""),
    [rows, list] = useState<Fields[]>(),
    [error, set] = useState("");
  async function run() {
    try {
      list(await api("ask", { q }));
      set("");
    } catch (e) {
      set((e as Error).message);
    }
  }
  return (
    <section className="card">
      <h2>Test the public assistant</h2>
      <p>Rebuilds the approved index in memory. No query history.</p>
      <div className="actions">
        <input
          style={{ flex: 1 }}
          type="search"
          aria-label="Visitor question"
          placeholder="What did the Panda reach?"
          value={q}
          onChange={(e) => ask(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run()}
        />
        <button onClick={run}>Rebuild & test</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {rows?.length === 0 && (
        <p>No supported evidence. Try a project or skill.</p>
      )}
      {rows?.map((x, i) => (
        <article key={i}>
          <h3>
            #{i + 1} · {String(x.label)}
          </h3>
          <p>{String(x.answer)}</p>
          <pre tabIndex={0}>
            {JSON.stringify(
              {
                source: x.source,
                project: x.project,
                matched: x.matched,
                evidence: x.evidence,
              },
              null,
              2,
            )}
          </pre>
        </article>
      ))}
    </section>
  );
}
export function Inspect({ d, v }: { d: Doc; v: Fields }) {
  if (d.kind === "theme") {
    const n = Math.min(
      ...["#b6c7d3", String(v.accent), "#f5f6f4"].map((x) =>
        contrast(x, String(v.background)),
      ),
    );
    return (
      <p className={n < 4.5 ? "notice" : ""}>
        Lowest tested text contrast · {n.toFixed(2)}:1{" "}
        {n < 4.5 ? "· Increase contrast before approval" : ""}
      </p>
    );
  }
  if (d.kind !== "seo") return null;
  const url = "https://gshankar.me" + v.path;
  return (
    <>
      <div className="card" style={{ background: "#f7fafc", color: "#12233c" }}>
        <span>{url}</span>
        <h2 style={{ color: "#1939ac" }}>{String(v.title)}</h2>
        {String(v.description)}
      </div>
      <details>
        <summary>Social & structured preview</summary>
        <pre tabIndex={0}>
          {JSON.stringify(
            {
              "@context": "https://schema.org",
              "@type": String(v.path).startsWith("/articles")
                ? "TechArticle"
                : "WebPage",
              url,
              name: v.socialTitle || v.title,
              description: v.socialDescription || v.description,
              image: v.image || "Generated OG image",
            },
            null,
            2,
          )}
        </pre>
      </details>
    </>
  );
}
export function Health({ view }: { view: View }) {
  return (
    <section className="card">
      <h1>Content health</h1>
      <p>
        Working records · check assets, dates and relationships before approval.
      </p>
      {view.missing.map((x) => (
        <p className="notice" key={x}>
          {x}
        </p>
      ))}
      {view.warnings.map((x, i) => (
        <a
          key={i}
          className="row"
          href={"#" + x.split(" · ")[0].replace(":", "/")}
        >
          {x}
        </a>
      ))}
    </section>
  );
}
