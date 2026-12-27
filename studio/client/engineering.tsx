/* eslint-disable @next/next/no-img-element -- Authenticated preview outside Next. */
import { useState } from "react";
import { api, type View } from "./api";
import { Form } from "./fields";
import { type Fields, type Doc, label } from "../model";
import { Chart, type Series } from "@/content/Charts";
import { go } from "./main";
import type { Props } from "./workspace";
const steps = [
  "Identity",
  "Engineering approach",
  "Evidence & limits",
  "Experiment",
  "Review",
];
export function Wizard({ view, notify, refresh }: Props) {
  const [i, next] = useState(0);
  const original = view.docs.find(
    (d) =>
      d.key ===
      "project:" +
        new URLSearchParams(location.hash.split("?")[1] || "").get("from"),
  );
  const [fields, change] = useState<Fields[]>([
    {
      title: original ? label(original) + " copy" : "",
      id: "",
      year: new Date().getFullYear(),
      category: original?.data.category || "Robotics",
      summary: original?.data.summary || "",
    },
    {
      contribution: "",
      architecture: "",
      method: "",
      tech: original?.data.tech || [""],
    },
    { results: "", lessons: "", source: "" },
    {
      template: original?.data.template || original?.id || "mission-x-citycar",
      description: "",
    },
  ]);
  const data = Object.assign({}, ...fields);
  async function submit() {
    try {
      const p = await api("project", { data, copy: original?.id });
      await refresh();
      go("project/" + p.id);
    } catch (e) {
      notify((e as Error).message);
    }
  }
  return (
    <div className="card">
      <span className="eyebrow">NEW PROJECT · {i + 1} OF 5</span>
      <h1>Build a case study</h1>
      <div className="actions">
        {steps.map((t, j) => (
          <button
            key={j}
            className={i === j ? "primary" : ""}
            onClick={() => next(j)}
          >
            {j + 1} · {t}
          </button>
        ))}
      </div>
      <div className="split">
        <div>
          <h2>{steps[i]}</h2>
          {i === 3 && (
            <label>
              Reviewed template
              <select
                value={data.template}
                onChange={(e) =>
                  change([
                    ...fields.slice(0, 3),
                    { ...fields[3], template: e.target.value },
                  ])
                }
              >
                {view.docs
                  .filter((d) => d.kind === "project" && !d.data.template)
                  .map((d) => (
                    <option value={d.id} key={d.id}>
                      {label(d)}
                    </option>
                  ))}
              </select>
            </label>
          )}
          {i === 4 ? (
            <pre tabIndex={0}>{JSON.stringify(data, null, 2)}</pre>
          ) : (
            <Form
              key={i}
              data={fields[i]}
              omit={["template"]}
              update={(x) => change(fields.map((v, j) => (j === i ? x : v)))}
            />
          )}
          <div className="actions">
            <button disabled={!i} onClick={() => next(i - 1)}>
              Back
            </button>
            <button
              className="primary"
              onClick={() => (i === 4 ? submit() : next(i + 1))}
            >
              {i === 4 ? "Create project drafts" : "Continue →"}
            </button>
          </div>
        </div>
        <div className="card">
          <span className="eyebrow">PROJECT CARD</span>
          <img
            src={
              "/api/media/" +
              view.docs.find(
                (d) => d.data.path === "/figures/" + data.template + ".svg",
              )?.id
            }
            alt="Template illustration"
          />
          <h2>{data.title || "Your project title"}</h2>
          <p>
            {data.category} · {data.year}
          </p>
          <p>{data.summary}</p>
          <small>
            Use a permanent lowercase ID with hyphens. Results must include
            scope and limitations. Add measurements and related Journal entries
            after creation. The project, experiment, challenge, evidence, answer
            and SEO each require review.
          </small>
        </div>
      </div>
    </div>
  );
}
export function Tools({ d, view }: { d: Doc; view: View }) {
  const [msg, tell] = useState(""),
    [plot, draw] = useState<Series>(),
    [url, link] = useState("");
  async function run(action: string) {
    try {
      const data = await api(action, { key: d.key });
      if (action === "plot") draw(data);
      else if (action === "columns") tell(JSON.stringify(data, null, 2));
      else {
        tell(
          action === "trial"
            ? "Solution verified · " + data.result.current
            : "Reproducible settings verified",
        );
        link(
          "http://" +
            location.hostname +
            ":" +
            view.preview +
            "/projects/" +
            (d.data.project || d.id) +
            "?exp=" +
            (data.token || data) +
            "#demo",
        );
      }
    } catch (e) {
      tell((e as Error).message);
    }
  }
  return (
    <>
      {d.kind === "project" && (
        <div className="actions">
          <a className="btn" href={"#project/new?from=" + d.id}>
            Duplicate as draft
          </a>
          {["demo", "challenge", "evidence"].map((k) => (
            <a key={k} href={"#" + k + "/" + d.id}>
              {k} →
            </a>
          ))}
        </div>
      )}
      {["challenge", "demo"].includes(d.kind) && (
        <>
          <button onClick={() => run("trial")}>Test challenge</button>
          <p>
            Checks the saved configuration against the reviewed solution. Keep
            the objective and hint consistent with the target.
          </p>
        </>
      )}
      {d.kind === "preset" && (
        <button onClick={() => run("preset")}>Test shared experiment</button>
      )}
      {d.kind === "dataset" && (
        <button onClick={() => run("plot")}>Inspect saved data</button>
      )}
      {d.data.category === "Raw dataset" && (
        <button onClick={() => run("columns")}>Inspect columns</button>
      )}
      {d.kind === "measurement" && (
        <>
          <p>
            Use <code>{"{{" + d.id + "}}"}</code> in a project, answer or
            article. Check the original report and any linked PDFs before
            approval.
          </p>
          <a
            href={
              String(d.data.source).startsWith("/")
                ? "http://" +
                  location.hostname +
                  ":" +
                  view.preview +
                  d.data.source
                : String(d.data.source)
            }
            rel="noreferrer"
            target="_blank"
          >
            Review source ↗
          </a>
        </>
      )}
      {msg && <pre role="status">{msg}</pre>}
      {url && (
        <a href={url} target="_blank" rel="noreferrer">
          Open tested configuration →
        </a>
      )}
      {plot && <Chart data={plot} />}
    </>
  );
}
