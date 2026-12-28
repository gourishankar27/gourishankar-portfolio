import {
  names,
  exampleLink,
  defaultDrive,
  type DriveCopy,
} from "@/lib/mecanum";
import { recommendations } from "@/lib/journal";
import { display } from "../claims";
import type { Doc, Fields } from "../model";
import type { Update } from "./fields";
import type { View } from "./api";
type Props = { view: View; v: Fields; update: Update };
export function outlineFor(project: Doc) {
  return {
    projectIds: [project.id],
    sources: ["/projects/" + project.id],
    body: "## What would you expect?\n\n\n## Inspect the evidence\n\n\n## What changed?\n\n\n## Limits and open questions\n\n",
  };
}
export function ArticleKit({
  view,
  v,
  update,
  creating,
}: Props & { creating: boolean }) {
  const ids = v.projectIds as string[],
    projects = view.approved.filter((d) => d.kind === "project");
  const append = (text: string, source?: string) =>
    update({
      ...v,
      body: String(v.body) + "\n\n" + text,
      sources: source
        ? [...new Set([...(v.sources as string[]), source])]
        : v.sources,
    });
  return (
    <section className="card">
      {creating && (
        <label>
          Start article from project
          <select
            value={ids[0] || ""}
            onChange={(e) => {
              const d = projects.find((x) => x.id === e.target.value);
              if (!d) return;
              const current = projects.find((x) => x.id === ids[0]);
              const keep =
                v.body && (!current || v.body !== outlineFor(current).body);
              update({
                ...v,
                ...outlineFor(d),
                ...(keep
                  ? {
                      body: v.body,
                      sources: [
                        ...new Set([
                          ...(v.sources as string[]),
                          "/projects/" + d.id,
                        ]),
                      ],
                    }
                  : {}),
              });
            }}
          >
            <option value="" disabled>
              Select an approved project
            </option>
            {projects.map((d) => (
              <option value={d.id} key={d.id}>
                {String(d.data.title)}
              </option>
            ))}
          </select>
        </label>
      )}
      {projects
        .filter((p) => ids.includes(p.id))
        .map((p) => {
          const base = "/projects/" + p.id;
          const related = view.approved.filter((d) => d.data.project === p.id);
          const steps = related
            .filter((d) => d.kind === "story")
            .flatMap((d) =>
              (d.data.steps as Fields[]).map(
                (s) => ({ ...s, story: d.id }) as Fields,
              ),
            );
          const figures = view.approved.filter(
            (d) =>
              d.kind === "media" &&
              /\.(webp|png|jpe?g|svg)$/i.test(String(d.data.path)) &&
              (String(d.data.path).startsWith(base + "/") ||
                JSON.stringify(p.data).includes(String(d.data.path))),
          );
          return (
            <div key={p.id}>
              <h2>{String(p.data.title)}</h2>
              <p>{String(p.data.summary)}</p>
              <p>
                Insert approved references at the end of your outline. Write
                your own interpretation.
              </p>
              <div className="actions">
                {related
                  .filter(
                    (d) =>
                      d.kind === "measurement" &&
                      d.data.verified &&
                      d.data.distribution,
                  )
                  .map((d) => (
                    <button
                      key={d.id}
                      onClick={() =>
                        append("{{" + d.id + "}}", String(d.data.source))
                      }
                    >
                      {String(d.data.name)} · {display(d.data)}
                    </button>
                  ))}
              </div>
              <div className="actions">
                {p.id === "mission-x-citycar" &&
                  names.map((name) => {
                    const copy =
                      (view.approved.find((d) => d.key === "demo:" + p.id)?.data
                        .drive as DriveCopy | undefined) ?? defaultDrive;
                    return (
                      <button
                        key={name}
                        onClick={() =>
                          append(
                            "[" +
                              copy[name] +
                              "](" +
                              exampleLink(name, "manual") +
                              ")",
                          )
                        }
                      >
                        {copy[name]}
                      </button>
                    );
                  })}
                {steps.map((s) => (
                  <button
                    key={String(s.id)}
                    onClick={() =>
                      append(
                        "[" +
                          s.title +
                          "](" +
                          base +
                          "?step=" +
                          s.id +
                          (s.story === "investigation" ? "&size=8" : "") +
                          "#" +
                          s.story +
                          ")",
                      )
                    }
                  >
                    {String(s.title)}
                  </button>
                ))}
              </div>
              <details>
                <summary>
                  Project figures and distribution rights ({figures.length})
                </summary>
                {figures.map((d) => {
                  const alt = String(
                    d.data.alt ||
                      steps.find((s) => s.figure === d.data.path)
                        ?.description ||
                      "Describe the finding",
                  ).replace(/[\[\]]/g, "");
                  return (
                    <p key={d.id}>
                      <button
                        disabled={!d.data.distribution}
                        onClick={() =>
                          append("![" + alt + "](" + d.data.path + ")")
                        }
                      >
                        {String(d.data.name)} ·{" "}
                        {d.data.distribution
                          ? "Approved for distribution"
                          : "Rights required"}
                      </button>
                    </p>
                  );
                })}
              </details>
            </div>
          );
        })}
      <h3>Case study excerpt</h3>
      <strong>{String(v.title || "Article title")}</strong>
      <p>{String(v.summary || "Add a summary for related reading.")}</p>
    </section>
  );
}
export function JournalPicks({ view, v, update }: Props) {
  const picks = recommendations(v),
    projects = view.approved.filter((d) => d.kind === "project");
  const sections = (id: string) =>
    (projects.find((x) => x.id === id)?.data.sections || []) as {
      id: string;
      title: string;
    }[];
  return (
    <fieldset>
      <legend>Journal recommendations</legend>
      {picks.map(({ project, section }, i) => (
        <div key={i} className="actions">
          <label>
            Case study {i + 1}
            <select
              value={project}
              onChange={(e) => {
                const project = e.target.value;
                update({
                  ...v,
                  journal: picks.with(i, {
                    project,
                    section: sections(project)[0]?.id || "results",
                  }),
                });
              }}
            >
              {projects.map((x) => (
                <option key={x.id} value={x.id}>
                  {String(x.data.title)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Section
            <select
              value={section}
              onChange={(e) =>
                update({
                  ...v,
                  journal: picks.with(i, { project, section: e.target.value }),
                })
              }
            >
              {sections(project).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
          {i > 0 && (
            <button
              onClick={() =>
                update({
                  ...v,
                  journal: picks.with(i, picks[i - 1]).with(i - 1, picks[i]),
                })
              }
            >
              Move up
            </button>
          )}
        </div>
      ))}
    </fieldset>
  );
}
