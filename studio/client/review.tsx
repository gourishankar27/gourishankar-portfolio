import { actionsFor, type Highlight } from "@/lib/facets";
import { useState } from "react";
import type { Doc, Fields } from "../model";
import { display } from "../claims";
import { api, type View } from "./api";
import type { Update } from "./fields";
type Props = { d: Doc; v: Fields; view: View; update: Update };
export function privateUrl(
  port: number,
  path: string,
  mode = "draft",
  selected = "",
) {
  const u = new URL(path, "http://" + location.hostname + ":" + port);
  u.searchParams.set("version", mode);
  if (selected) u.searchParams.set("selected", selected);
  return u.href;
}
function Copy({ path }: { path: string }) {
  const [msg, set] = useState("");
  return (
    <button
      onClick={async () => {
        const url = "https://www.gshankar.me" + path;
        try {
          await navigator.clipboard.writeText(url);
          set("Copied");
        } catch {
          set(url);
        }
      }}
    >
      {msg || "Copy public link"}
    </button>
  );
}
function RoleEvidence({
  project,
  view,
  v,
  update,
  highlights,
}: {
  project: string;
  view: View;
  v: Fields;
  update: Update;
  highlights: Highlight[];
}) {
  const demo = view.approved.find((d) => d.key === "demo:" + project)?.data;
  const proof = view.approved.find(
    (d) => d.key === "evidence:" + project,
  )?.data;
  const current = highlights.find((x) => x.project === project) ?? { project };
  if (!demo || !proof) return <p>Choose an approved project with evidence.</p>;
  const patch = (data: Partial<Highlight>) =>
    update({
      ...v,
      highlights: [
        ...highlights.filter((x) => x.project !== project),
        { ...current, ...data },
      ],
    });
  const actions = actionsFor(project, String(proof.source));
  return (
    <>
      <p>
        Leave blank to follow the approved project. Use measurement references
        for changing results.
      </p>
      {(["contribution", "outcome", "scope"] as const).map((k, i) => (
        <label key={k}>
          {
            [
              "My contribution",
              "Result or qualitative outcome",
              "Scope and limits",
            ][i]
          }
          <textarea
            rows={2}
            maxLength={k === "outcome" ? 300 : 400}
            value={current[k] || ""}
            placeholder={String(
              [
                demo.contribution,
                proof.headline || demo.result,
                proof.scope || proof.label,
              ][i],
            )}
            onChange={(e) => patch({ [k]: e.target.value })}
          />
        </label>
      ))}
      <div className="actions">
        {view.approved
          .filter(
            (x) =>
              x.kind === "measurement" &&
              x.data.project === project &&
              x.data.verified &&
              x.data.distribution,
          )
          .map((x) => (
            <button
              key={x.id}
              onClick={() =>
                patch({
                  outcome: (
                    (current.outcome || "") +
                    " {{" +
                    x.id +
                    "}}"
                  ).trim(),
                })
              }
            >
              {x.id}
            </button>
          ))}
      </div>
      <label>
        Named action
        <select
          value={current.action || actions[0][0]}
          onChange={(e) => patch({ action: e.target.value })}
        >
          {actions.map(([path, label]) => (
            <option key={path} value={path}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
export function ProfileEditor({ v, d, view, update }: Props) {
  const ids = v.projects as string[],
    highlights = (v.highlights ?? []) as Highlight[],
    list = view.approved.filter(
      (x) => x.kind === "project" && x.approved && x.state !== "withdrawn",
    );
  const url = "/work/" + d.id;
  return (
    <>
      <label>
        Profile title
        <input
          value={String(v.title)}
          onChange={(e) => update({ ...v, title: e.target.value })}
        />
      </label>
      <label>
        Introduction
        <textarea
          value={String(v.intro)}
          onChange={(e) => update({ ...v, intro: e.target.value })}
        />
      </label>
      {ids.map((id, i) => (
        <fieldset key={i}>
          <div className="actions">
            <label>
              Project {i + 1}
              <select
                value={id}
                onChange={(e) =>
                  update({
                    ...v,
                    projects: ids.with(i, e.target.value),
                    highlights: highlights.filter((h) => h.project !== id),
                  })
                }
              >
                {list.map((x) => (
                  <option key={x.id} value={x.id}>
                    {String(x.data.title)}
                  </option>
                ))}
              </select>
            </label>
            {i > 0 && (
              <button
                onClick={() =>
                  update({
                    ...v,
                    projects: ids.with(i, ids[i - 1]).with(i - 1, id),
                  })
                }
              >
                Move up
              </button>
            )}
          </div>
          <RoleEvidence
            key={id}
            project={id}
            {...{ v, view, update, highlights }}
          />
        </fieldset>
      ))}
      <label>
        Résumé
        <select
          value={String(v.resume)}
          onChange={(e) => update({ ...v, resume: e.target.value })}
        >
          {view.docs
            .filter((x) => x.kind === "resume" && x.approved)
            .map((x) => (
              <option key={x.id} value={x.id}>
                {x.id}
              </option>
            ))}
        </select>
      </label>
      {(d.id !== v.resume ||
        new Set(ids).size !== 3 ||
        ids.some((id) => !list.some((x) => x.id === id))) && (
        <p role="alert">
          Choose three distinct approved projects and the matching résumé.
        </p>
      )}
      <p>
        Check Mobile in Preview. Open the saved draft and use Print for the
        handout.
      </p>
      <div className="actions">
        <a
          href={privateUrl(view.preview, url)}
          target="_blank"
          rel="noreferrer"
        >
          Print preview
        </a>
        <Copy path={url} />
      </div>
    </>
  );
}
export function Claim({ d, view, v }: Props) {
  const [old, set] = useState<Fields>();
  const local = view.docs.find(
    (x) => x.kind === "media" && x.data.path === v.source,
  );
  const source = local
    ? "/api/media/" + local.id
    : /^https:\/\//.test(String(v.source))
      ? String(v.source)
      : "";
  const refs = view.edges.filter((e) => e.target === d.key);
  return (
    <section className="card">
      <code>{"{{" + d.id + "}}"}</code>
      <p>
        Recheck the source revision, sample, figures and PDF wording. Keep any
        missing logs disclosed.
      </p>
      {source && (
        <a href={source} rel="noreferrer" target="_blank">
          Open cited document
        </a>
      )}
      <div className="actions">
        <button
          onClick={async () =>
            set(
              (await api("history", { key: d.key })).find(
                (x: { rev: number }) => x.rev === d.approved,
              )?.data,
            )
          }
        >
          Compare approved
        </button>
        {old && (
          <span>
            Approved {display(old)} · Editing {display(v)}
          </span>
        )}
      </div>
      <details open>
        <summary>Uses and review reminders</summary>
        {refs.map((e) => (
          <p key={e.source + e.reason}>
            <a href={"#" + e.source.replace(":", "/")}>{e.source}</a> ·{" "}
            {e.reason}
          </p>
        ))}
        {old &&
          view.docs
            .filter(
              (x) =>
                x.key !== d.key &&
                JSON.stringify(x.data).includes(display(old)),
            )
            .map((x) => <p key={x.key}>Check literal wording in {x.key}</p>)}
        {view.docs
          .filter(
            (x) =>
              x.kind === "media" &&
              x.data.format === "pdf" &&
              (String(x.data.path).includes(String(v.project)) ||
                String(x.data.path).includes("resume")),
          )
          .map((x) => (
            <p key={x.id}>
              <a target="_blank" rel="noreferrer" href={"/api/media/" + x.id}>
                Inspect PDF · {String(x.data.name)}
              </a>
            </p>
          ))}
      </details>
    </section>
  );
}
export function AnswerReview() {
  const [result, set] =
      useState<{ q: string; before: unknown; after: unknown }[]>(),
    [error, show] = useState("");
  return (
    <>
      <button
        onClick={() =>
          api("answersDiff")
            .then(set)
            .catch((e) => show(e.message))
        }
      >
        Compare curated answers
      </button>
      <p role="status">
        {error ||
          (result && result.length + " answers changed in private preview")}
      </p>
      {result?.map((r) => (
        <details key={r.q}>
          <summary>{r.q}</summary>Approved
          <pre>{JSON.stringify(r.before, null, 2)}</pre>Draft
          <pre>{JSON.stringify(r.after, null, 2)}</pre>
        </details>
      ))}
    </>
  );
}
export function JournalTransfer({
  view,
  refresh,
}: {
  view: View;
  refresh: () => Promise<void>;
}) {
  const [id, select] = useState(""),
    [media, check] = useState<string[]>([]),
    [file, load] = useState<Fields>(),
    [slug, rename] = useState(""),
    [report, show] = useState<{
      token: string;
      issues: string[];
      existingRevisions: number;
      figures: number;
    }>(),
    [message, tell] = useState("");
  const articles = view.docs.filter((x) => x.kind === "article"),
    d = articles.find((x) => x.id === id);
  async function run(fn: () => Promise<void>) {
    tell("");
    try {
      await fn();
    } catch (e) {
      tell((e as Error).message);
    }
  }
  function clear() {
    load(undefined);
    show(undefined);
    rename("");
    tell("");
  }
  return (
    <details className="card">
      <summary>Transfer a private draft</summary>
      <p>
        Work in a restored test profile first. Keep the package outside Git and
        cloud folders. Check the text and rights before saving.
      </p>
      <label>
        One article
        <select
          value={id}
          onChange={(e) => {
            select(e.target.value);
            check([]);
          }}
        >
          <option value="">Select…</option>
          {articles.map((a) => (
            <option key={a.id}>{a.id}</option>
          ))}
        </select>
      </label>
      {d && (
        <>
          <pre>{JSON.stringify(d.data, null, 2)}</pre>
          {view.docs
            .filter(
              (x) =>
                x.kind === "media" &&
                String(d.data.body).includes("](" + x.data.path + ")"),
            )
            .map((m) => (
              <label key={m.key}>
                <input
                  type="checkbox"
                  disabled={!m.data.distribution}
                  checked={media.includes(m.id)}
                  onChange={(e) =>
                    check(
                      e.target.checked
                        ? [...media, m.id]
                        : media.filter((x) => x !== m.id),
                    )
                  }
                />
                {String(m.data.path)} ·{" "}
                {m.data.distribution ? "rights confirmed" : "check rights"}
              </label>
            ))}
          <button
            onClick={() =>
              run(async () => {
                const data = await api("pack", { key: d.key, media }),
                  a = document.createElement("a");
                a.href = URL.createObjectURL(
                  new Blob([JSON.stringify(data)], {
                    type: "application/json",
                  }),
                );
                a.download = d.id + ".journal.json";
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1500);
              })
            }
          >
            Save private package
          </button>
        </>
      )}
      <label>
        Review a package
        <input
          type="file"
          accept=".json"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            clear();
            if (f)
              void run(async () => {
                if (f.size > 24000000 || !f.name.endsWith(".journal.json"))
                  throw Error("Choose a .journal.json under 24 MB");
                load(JSON.parse(await f.text()));
              });
          }}
        />
      </label>
      {file && (
        <>
          <pre>
            {JSON.stringify(file, (k, v) => (k === "bytes" ? "[image]" : v), 2)}
          </pre>
          <label>
            New slug if needed
            <input
              value={slug}
              placeholder={String(file.slug)}
              onChange={(e) => {
                rename(e.target.value);
                show(undefined);
              }}
            />
          </label>
          <div className="actions">
            <button
              onClick={() =>
                run(async () =>
                  show(await api("dryRun", { package: file, slug })),
                )
              }
            >
              Dry run
            </button>
            <button onClick={clear}>Cancel</button>
          </div>
          {report && (
            <>
              <p>
                {report.existingRevisions} prior revisions · {report.figures}{" "}
                figures · {report.issues.join(" · ") || "No conflicts"}
              </p>
              {!report.issues.length && (
                <button
                  onClick={() =>
                    run(async () => {
                      if (!confirm("Create a private draft in this profile?"))
                        return;
                      await api("importDraft", {
                        package: file,
                        slug,
                        token: report.token,
                        confirm: true,
                      });
                      clear();
                      await refresh();
                      tell("Draft created. Review file rights separately.");
                    })
                  }
                >
                  Create private draft
                </button>
              )}
            </>
          )}
        </>
      )}
      <p role="status">{message}</p>
    </details>
  );
}
