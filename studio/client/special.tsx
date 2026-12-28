/* eslint-disable @next/next/no-img-element -- Local authenticated media requires direct requests. */
import { defaultDrive, names, type DriveCopy } from "@/lib/mecanum";
import { StepEditor } from "./steps";
import { ArticleKit, outlineFor, JournalPicks } from "./journal";
import { Claim, ProfileEditor, privateUrl } from "./review";
import { profileCopy } from "@/lib/profile-copy";
import { useState } from "react";
import { api, size, type View } from "./api";
import {
  type Fields,
  type Kind,
  type Doc,
  label,
  classes,
  charts,
} from "../model";
import { Form, type Update, Field, human } from "./fields";
import { blanks } from "../create";
import defaults from "@/snapshot/theme.json";
import { go, modules } from "./main";
import type { Props } from "./workspace";
export function Upload({
  category = "Photo",
  done,
  replace,
}: {
  category?: string;
  done: (x: Doc) => void;
  replace?: Doc;
}) {
  const [kind, set] = useState(category),
    [msg, tell] = useState("");
  return (
    <div>
      {category !== "Resume PDF" && !replace && (
        <label>
          Category
          <select value={kind} onChange={(e) => set(e.target.value)}>
            {[
              "Photo",
              "Screenshot",
              "Diagram",
              "Research figure",
              "Video",
              "PDF",
              "Report",
              "Slides",
              "Model",
              "Raw dataset",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        {replace ? "Replace file" : "Upload privately"}
        <input
          type="file"
          accept={
            category === "Resume PDF"
              ? ".pdf"
              : ".png,.jpg,.jpeg,.webp,.pdf,.csv,.json,.mp4,.glb"
          }
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            if (
              replace &&
              !confirm(
                "Replace this asset across its listed uses after approval?",
              )
            )
              return;
            if (f.size > 26214400) return tell("Choose a file under 25 MiB.");
            const reader = new FileReader();
            reader.onload = async () => {
              tell("Validating…");
              try {
                const x = await api("upload", {
                  value: String(reader.result).split(",")[1],
                  name: f.name,
                  category: kind,
                  replace: replace?.id,
                  base: replace?.rev,
                });
                tell("Private file saved");
                done(x);
              } catch (e) {
                tell((e as Error).message);
              }
            };
            reader.readAsDataURL(f);
          }}
        />
      </label>
      <p role="status">{msg}</p>
    </div>
  );
}
export function New({ view, page, refresh, notify }: Props) {
  const kind = page as Kind;
  const project = new URLSearchParams(location.hash.split("?")[1]).get(
    "project",
  );
  const selected = view.approved.find(
    (x) => x.kind === "project" && x.id === project,
  );
  const [id, set] = useState(""),
    [v, update] = useState<Fields>({
      ...blanks[kind],
      ...(kind === "article"
        ? {
            author: view.approved.find((d) => d.kind === "profile")?.data.name,
            ...(selected ? outlineFor(selected) : {}),
          }
        : {}),
    });
  async function create() {
    try {
      const d = await api("create", { kind, id, data: v });
      await refresh();
      go(kind + "/" + d.id);
    } catch (e) {
      notify((e as Error).message);
    }
  }
  return (
    <div className="card">
      <h1>New {modules[page][0]}</h1>
      {page === "media" ? (
        <Upload
          done={async (d) => {
            await refresh();
            go("media/" + d.id);
          }}
        />
      ) : (
        <>
          <label>
            Stable ID{" "}
            <small>
              Lowercase letters, digits and hyphens. Permanent after creation.
            </small>
            <input value={id} onChange={(e) => set(e.target.value)} />
          </label>
          <Special {...{ kind, view, v, update, refresh }} />
          <button className="primary" onClick={create}>
            Create draft
          </button>
        </>
      )}
    </div>
  );
}
export function Special({
  kind,
  v,
  update,
  view,
  d,
  refresh,
}: {
  kind: Kind;
  v: Fields;
  update: Update;
  view: View;
  d?: Doc;
  refresh: Props["refresh"];
}) {
  const patch = (x: Fields) => update({ ...v, ...x });
  const omit = [
    "hash",
    "webHash",
    "bytes",
    "webBytes",
    "path",
    "format",
    "model",
    "template",
    "drive",
    "pdfPath",
    "downloadFilename",
    "publishedAt",
  ];
  const fields: Fields = { ...(kind === "profile" ? profileCopy : {}), ...v };
  const [columns, setColumns] = useState<string[]>([]),
    [message, show] = useState("");
  const options: Record<string, string[]> = {};
  const docs = (k: string) =>
    view.docs.filter((x) => x.kind === k && x.state !== "archived");
  const projects = docs("project").map((d) => d.id);
  if (
    [
      "education",
      "experience",
      "publication",
      "achievement",
      "node",
      "skills",
    ].includes(kind)
  )
    Object.assign(fields, {
      order: v.order ?? 999,
      ...(kind !== "skills" && kind !== "node"
        ? { projects: v.projects || [], document: v.document || "" }
        : {}),
    });
  if (kind === "article") {
    Object.assign(fields, {
      related: v.related || [],
      correctionNote: v.correctionNote ?? "",
    });
    options.preset = docs("preset").map((d) => d.id);
    options.dataset = docs("dataset").map((d) => d.id);
    omit.push("body");
  }
  if (kind === "dataset" && columns.length) {
    options.x = columns;
    options.y = columns;
  }
  if (kind === "project") {
    Object.assign(fields, {
      art: v.art || "",
      related: v.related || [],
      links: v.links || [],
      media: v.media || [],
      metrics: v.metrics || [],
      tags: v.tags || [],
      highlights: v.highlights || [],
    });
  }
  if (kind === "theme") options.font = ["Man", "Arial", "system-ui"];
  if (kind === "measurement") {
    options.classification = [...classes];
    fields.method ??= "";
    options.project = projects;
    omit.push("denominator");
  }
  if (kind === "dataset") {
    options.chart = [...charts];
    options.missing = ["Reject", "Skip"];
    options.asset = docs("media")
      .filter((d) => d.data.category === "Raw dataset")
      .map((d) => d.id);
  }
  if ("project" in v) options.project = projects;
  if (kind === "home") {
    omit.push("featured", "journal");
    options.photo = docs("media")
      .filter((x) =>
        ["jpg", "jpeg", "webp", "png"].includes(String(x.data.format)),
      )
      .map((x) => String(x.data.path));
  }
  if (kind === "resume") {
    options.asset = docs("media")
      .filter((x) => x.data.format === "pdf")
      .map((x) => x.id);
  }
  if (kind === "media") omit.push("category");
  if (kind === "node")
    Object.assign(fields, {
      articles: v.articles || [],
      category: v.category || "",
    });
  if (kind === "knowledge")
    Object.assign(fields, {
      question: v.question || "",
      followUp: v.followUp || [],
      projects: v.projects || [],
      articles: v.articles || [],
      resumes: v.resumes || [],
    });
  if (kind === "seo" && !d) omit.splice(omit.indexOf("path"), 1);
  if (kind === "story" && d) return <StepEditor {...{ v, d, view, update }} />;
  if (kind === "role" && d)
    return <ProfileEditor {...{ v, d, view, update }} />;
  const url = "/api/media/" + (kind === "resume" ? v.asset : d?.id);
  return (
    <>
      {kind === "project" &&
        d &&
        view.approved.some((x) => x.key === d.key) && (
          <a className="btn" href={"#article/new?project=" + d.id}>
            Start article from project
          </a>
        )}
      {kind === "home" && <JournalPicks {...{ view, v, update }} />}
      {kind === "demo" && d?.id === "mission-x-citycar" && (
        <DriveEditor
          view={view}
          copy={(v.drive as DriveCopy) || defaultDrive}
          change={(drive) => patch({ drive })}
        />
      )}
      {kind === "article" && (
        <ArticleKit {...{ view, v, update }} creating={!d} />
      )}
      {kind === "measurement" && (
        <section className="card">
          <label>
            <input
              type="checkbox"
              checked={v.denominator != null}
              onChange={(e) => {
                const data = { ...v };
                if (e.target.checked)
                  data.denominator = Math.max(
                    1,
                    Number(v.sampleSize),
                    Number(v.value),
                  );
                else delete data.denominator;
                update(data);
              }}
            />{" "}
            Count a fraction of a sample
          </label>
          {v.denominator != null && (
            <label>
              Denominator · update the sample and recheck the method
              <input
                type="number"
                min="1"
                step="1"
                value={String(v.denominator)}
                onChange={(e) => {
                  const denominator = e.currentTarget.valueAsNumber;
                  if (Number.isInteger(denominator))
                    patch({ denominator, sampleSize: denominator });
                }}
              />
            </label>
          )}
          <p>
            Zero sample size denotes an unspecified sample for a standalone
            result. Leave the source date empty when unknown. The review queue
            records its own timestamp. Use the value field for the numerator.
            Confirm classification, source revision and rights separately.
          </p>
        </section>
      )}
      {kind === "measurement" && d && <Claim {...{ v, d, view, update }} />}
      {kind === "article" && d && (
        <section className="card">
          <strong>Editorial review</strong>
          <p>
            Check attribution, sources, figure descriptions and reading width.
          </p>
          {[
            "/articles/" + d.id,
            ...(v.projectIds as string[]).map((p) => "/projects/" + p),
          ].map((p) => (
            <p key={p}>
              <a
                href={privateUrl(view.preview, p, "draft", d.key)}
                target="_blank"
                rel="noreferrer"
              >
                Preview {p}
              </a>
            </p>
          ))}
        </section>
      )}
      {kind === "node" && (
        <small>
          Related skills, experiences and articles use stable IDs, one per line.
          Select projects to override automatic matching.
        </small>
      )}
      {kind === "article" && (
        <>
          <small>
            {Math.max(1, Math.ceil(String(v.body).split(/\s+/).length / 210))}{" "}
            min read · Markdown, GFM & math
          </small>
          <div className="actions">
            {Object.entries({
              Heading: "## ",
              Code: "~~~ts\n\n~~~",
              Equation: "$$\n\n$$",
              Table: "| Metric | Value |\n|---|---|\n| | |",
              Footnote: "[^1]\n\n[^1]: ",
              Experiment: "<Experiment />",
              Figure: '![Description](/images/filename.webp "Caption")',
            }).map(([k, s]) => (
              <button
                key={k}
                onClick={() => patch({ body: v.body + "\n\n" + s })}
              >
                {k}
              </button>
            ))}
          </div>
          <Field name="body" v={v.body} set={(body) => patch({ body })} />
          <p>
            Use a project citation in Sources. The selected preset and chart
            appear before References.
          </p>
        </>
      )}
      {kind === "dataset" && (
        <>
          <button
            disabled={!v.asset}
            onClick={async () => {
              try {
                const t = await api("columns", { key: "media:" + v.asset });
                setColumns(t.keys);
                show(t.count + " records · " + t.keys.join(", "));
              } catch (e) {
                show((e as Error).message);
              }
            }}
          >
            Load columns
          </button>
          <p>{message}</p>
        </>
      )}
      {kind === "preset" && (
        <button
          disabled={!v.project}
          onClick={() => {
            const demo = docs("demo").find((x) => x.id === v.project)?.data;
            if (demo)
              patch({
                parameters: Object.fromEntries(
                  Object.keys(demo.bounds as Fields).map((k) => [
                    k,
                    (demo.defaults as Fields)[k],
                  ]),
                ),
              });
          }}
        >
          Load template controls
        </button>
      )}
      {kind === "theme" && (
        <div className="actions">
          <button onClick={() => update({ ...defaults })}>
            Night Sky · default
          </button>
          <button
            onClick={() =>
              update({
                ...defaults,
                background: "#101029",
                accent: "#c6b1ff",
                density: 256,
              })
            }
          >
            Nebula
          </button>
          <button
            onClick={() =>
              update({ ...defaults, motion: 0, density: 72, orbits: false })
            }
          >
            Still
          </button>
        </div>
      )}
      {kind === "home" && (
        <fieldset>
          <legend>Featured order</legend>
          {(v.featured as string[]).map((id, i, a) => (
            <label key={i}>
              Slot {i + 1}
              <select
                value={id}
                onChange={(e) => {
                  const next = [...a],
                    j = a.indexOf(e.target.value);
                  if (j !== -1) next[j] = id;
                  next[i] = e.target.value;
                  patch({ featured: next });
                }}
              >
                {projects.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
      )}
      {kind === "resume" && (
        <>
          <Upload
            category="Resume PDF"
            done={async (m) => {
              await refresh();
              if (confirm("Select this private PDF as the draft version?"))
                patch({ asset: m.id });
            }}
          />
          <a href={url} target="_blank" rel="noreferrer">
            Open selected PDF ↗
          </a>
          <object
            aria-label="Selected resume"
            data={url}
            type="application/pdf"
            width="100%"
            height="320"
          />
          <p>
            {String(v.pdfPath)} · Approve the PDF in Media before approving this
            version.
          </p>
        </>
      )}
      {kind === "media" && (
        <>
          <p>
            {String(v.path)} · {size(Number(v.bytes))} →{" "}
            {size(Number(v.webBytes))}
          </p>
          {["png", "jpg", "webp", "jpeg", "svg"].includes(String(v.format)) && (
            <img alt={String(v.alt)} src={url + "?v=" + d?.rev} />
          )}
          <a href={url} target="_blank" rel="noreferrer">
            Inspect file ↗
          </a>
          {d && (
            <Upload
              replace={d}
              category={String(v.category)}
              done={() => {
                location.reload();
              }}
            />
          )}
        </>
      )}
      {Object.entries(options).map(([k, a]) => (
        <label key={k}>
          {human(k)}
          <select
            value={String(v[k])}
            onChange={(e) => {
              if (
                kind !== "resume" ||
                confirm("Change the draft resume selection?")
              )
                patch({ [k]: e.target.value });
            }}
          >
            <option value="">Select…</option>
            {a.map((x) => (
              <option key={x} value={x}>
                {(docs("media").find((d) => d.id === x || d.data.path === x)
                  ?.data.name as string) || x}
              </option>
            ))}
          </select>
        </label>
      ))}
      {["projects", "relatedProjectIds", "projectIds"]
        .filter((k) => k in fields)
        .map((k) => {
          omit.push(k);
          const a = fields[k] as string[];
          return (
            <details key={k}>
              <summary>
                {human(k)} · {a.length}
              </summary>
              {docs("project").map((p) => (
                <label key={p.id}>
                  <input
                    type="checkbox"
                    checked={a.includes(p.id)}
                    onChange={(e) =>
                      patch({
                        [k]: e.target.checked
                          ? [...a, p.id]
                          : a.filter((x) => x !== p.id),
                      })
                    }
                  />
                  {label(p)}
                </label>
              ))}
            </details>
          );
        })}
      <Form
        data={fields}
        update={update}
        omit={[...omit, ...Object.keys(options)]}
      />
    </>
  );
}

function DriveEditor({
  view,
  copy,
  change,
}: {
  view: View;
  copy: DriveCopy;
  change: (v: DriveCopy) => void;
}) {
  return (
    <fieldset>
      <legend>Mission-X · wheel commands</legend>
      {(["question", "explanation", ...names] as const).map((k) => (
        <label key={k}>
          {k === "question"
            ? "Drive question"
            : k === "explanation"
              ? "Drive explanation"
              : "Preset · " + defaultDrive[k]}
          <input
            maxLength={k === "question" ? 110 : k === "explanation" ? 500 : 24}
            value={copy[k]}
            onChange={(e) => change({ ...copy, [k]: e.target.value })}
          />
        </label>
      ))}
      <label>
        Reviewed diagram
        <select
          value={copy.diagram}
          onChange={(e) => change({ ...copy, diagram: e.target.value })}
        >
          {view.approved
            .filter(
              (x) =>
                x.kind === "media" &&
                x.data.distribution &&
                /^\/projects\/mission-x-citycar\/.*\.(svg|webp|png|jpg)$/.test(
                  String(x.data.path),
                ),
            )
            .map((x) => (
              <option key={x.id} value={String(x.data.path)}>
                {String(x.data.name)}
              </option>
            ))}
        </select>
      </label>
      <p>Labels can change. Shared commands and equations remain fixed.</p>
    </fieldset>
  );
}
