import { evaluation, summarize, type Evaluation } from "@/lib/rfq";
import type { Step } from "@/components/projects/story";
import type { Doc, Fields } from "../model";
import type { Update } from "./fields";
import type { View } from "./api";
import { privateUrl } from "./review";
export function StepEditor({
  d,
  v,
  view,
  update,
}: {
  d: Doc;
  v: Fields;
  view: View;
  update: Update;
}) {
  const steps = v.steps as Step[],
    arm = d.id === "contact-story";
  const save = (steps: Step[]) => update({ ...v, steps });
  const blocks = arm
    ? ["text", "figure", "diagram", "slip"]
    : ["text", "figure"];
  const fixed = arm
    ? ["predict", "slip", "fixture", "plot"]
    : ["coverage", "compare", "limits"];
  return (
    <>
      {!arm && (
        <EvaluationEditor
          value={(v.evaluation as Evaluation | undefined) ?? evaluation}
          approved={
            view.approved.find((x) => x.key === d.key)?.data.evaluation as
              Evaluation | undefined
          }
          change={(evaluation) => update({ ...v, evaluation })}
        />
      )}
      <label>
        Investigation title
        <input
          value={String(v.title)}
          onChange={(e) => update({ ...v, title: e.target.value })}
        />
      </label>
      <p>
        Save before previewing. Shared IDs stay fixed when reordered. Use
        History to restore a saved revision.
      </p>
      {steps.map((s, i) => {
        const patch = (values: Partial<Step>) =>
          save(steps.with(i, { ...s, ...values }));
        const url =
          "/projects/" +
          v.project +
          "?step=" +
          encodeURIComponent(s.id) +
          (arm ? "" : "&size=8") +
          "#" +
          d.id;
        return (
          <details className="card" key={i}>
            <summary>
              {i + 1} · {s.title}
            </summary>
            <label>
              Stable step ID
              <input
                value={s.id}
                readOnly={fixed.includes(s.id)}
                onChange={(e) => patch({ id: e.target.value })}
              />
            </label>
            <label>
              Heading
              <input
                value={s.title}
                onChange={(e) => patch({ title: e.target.value })}
              />
            </label>
            <label>
              Explanation
              <textarea
                value={s.text}
                onChange={(e) => patch({ text: e.target.value })}
              />
            </label>
            <label>
              Optional question
              <input
                value={s.question || ""}
                onChange={(e) => patch({ question: e.target.value })}
              />
            </label>
            <label>
              Block
              <select
                disabled={s.id === "compare"}
                value={s.block}
                onChange={(e) =>
                  patch({
                    block: e.target.value,
                    figure: undefined,
                    description: undefined,
                  })
                }
              >
                {[...blocks, ...(s.id === "compare" ? ["comparison"] : [])].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
            {s.block === "figure" && (
              <>
                <label>
                  Approved figure
                  <select
                    value={s.figure || ""}
                    onChange={(e) =>
                      patch({ figure: e.target.value || undefined })
                    }
                  >
                    <option value="">Choose a figure</option>
                    {view.docs
                      .filter(
                        (x) =>
                          x.kind === "media" &&
                          x.approved &&
                          x.data.distribution &&
                          /\.(?:png|webp|jpe?g|svg)$/i.test(
                            String(x.data.path),
                          ),
                      )
                      .map((x) => (
                        <option key={x.id}>{String(x.data.path)}</option>
                      ))}
                  </select>
                </label>
                <label>
                  Describe the figure
                  <input
                    value={s.description || ""}
                    onChange={(e) => patch({ description: e.target.value })}
                  />
                </label>
              </>
            )}
            <label>
              Source
              <input
                value={s.source || ""}
                onChange={(e) => patch({ source: e.target.value })}
              />
            </label>
            <div className="actions">
              <button
                disabled={!i}
                onClick={() => save(steps.with(i, steps[i - 1]).with(i - 1, s))}
              >
                Move up
              </button>
              <button
                disabled={i === steps.length - 1}
                onClick={() => save(steps.with(i, steps[i + 1]).with(i + 1, s))}
              >
                Move down
              </button>
              <button
                disabled={steps.length >= 20}
                onClick={() =>
                  save([
                    ...steps.slice(0, i + 1),
                    {
                      ...s,
                      id: "step-" + crypto.randomUUID().slice(0, 8),
                      block: s.block === "comparison" ? "text" : s.block,
                    },
                    ...steps.slice(i + 1),
                  ])
                }
              >
                Duplicate
              </button>
              {!fixed.includes(s.id) && (
                <button onClick={() => save(steps.filter((_, n) => n !== i))}>
                  Remove
                </button>
              )}
              <a
                href={privateUrl(view.preview, url)}
                target="_blank"
                rel="noreferrer"
              >
                Preview step
              </a>
              <a
                href={"https://www.gshankar.me" + url}
                onClick={(e) => {
                  e.preventDefault();
                  void navigator.clipboard.writeText(e.currentTarget.href);
                }}
              >
                Copy public link
              </a>
            </div>
          </details>
        );
      })}
      <button onClick={() => save(d.data.steps as Step[])}>
        Restore saved steps
      </button>
    </>
  );
}

function EvaluationEditor({
  value,
  approved = evaluation,
  change,
}: {
  value: Evaluation;
  approved?: Evaluation;
  change: (next: Evaluation) => void;
}) {
  const { overall } = summarize(value),
    before = summarize(approved).overall;
  return (
    <details className="card">
      <summary>Check the numbers · five aggregate rows</summary>
      <p>
        Only fictional request counts. No supplier files, names or individual
        quotes. Twelve requests per group. Approval affects the investigation,
        table, chart, results, AI profile and search. Reconcile measurements and
        the pinned evaluation before release.
      </p>
      {value.rows.map((row, i) => (
        <fieldset key={row.size}>
          <legend>
            {row.size} lines · {row.total * row.size} checked
          </legend>
          <div className="actions">
            {(["a", "b", "d"] as const).map((k) => (
              <label key={k}>
                Verified {k.toUpperCase()} · approved{" "}
                {approved.rows.find((x) => x.size === row.size)?.[k]}
                <input
                  type="number"
                  min={0}
                  max={12}
                  step={1}
                  value={row[k]}
                  onChange={(e) => {
                    const n = e.currentTarget.valueAsNumber;
                    if (Number.isInteger(n) && n >= 0 && n <= 12)
                      change({
                        ...value,
                        rows: value.rows.with(i, { ...row, [k]: n }),
                        download: "withheld",
                        permission: "",
                      });
                  }}
                />
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <p role="status">
        A / B / D · approved {before.a} / {before.b} / {before.d} → draft{" "}
        {overall.a} / {overall.b} / {overall.d} of {overall.total}.{" "}
        {overall.take}
      </p>
      <label>
        CSV distribution
        <select
          value={value.download}
          onChange={(e) =>
            change({
              ...value,
              download: e.target.value as Evaluation["download"],
              permission: "",
            })
          }
        >
          <option value="withheld">Withhold pending permission</option>
          <option value="verified">I verified redistribution rights</option>
          <option value="withdrawn">Withdraw download</option>
        </select>
      </label>
      {value.download === "verified" && (
        <label>
          Public rights evidence (HTTPS)
          <input
            type="url"
            value={value.permission}
            onChange={(e) => change({ ...value, permission: e.target.value })}
          />
        </label>
      )}
    </details>
  );
}
