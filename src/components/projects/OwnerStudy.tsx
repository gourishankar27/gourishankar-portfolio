"use client";
import Image from "next/image";
import { Fragment } from "react";
import { readings, overall, evaluation, csv } from "@/lib/rfq";
import { useStory, CopyStep, type Story } from "./story";

function Comparison({
  size,
  select,
}: {
  size: string;
  select: (n: string) => void;
}) {
  const methods = [
    ["d", "Bounded hybrid"],
    ["b", "Coverage-aware native"],
    ["a", "Native batching"],
  ] as const;
  const row = readings.find((r) => r.size === size)!;
  return (
    <fieldset>
      <legend>Line items per request</legend>
      {readings.map((r) => (
        <Fragment key={r.size}>
          <input
            id={"s" + r.size}
            type="radio"
            name="size"
            value={r.size}
            aria-controls={"reading" + r.size}
            checked={size === r.size}
            onChange={() => select(r.size)}
          />
          <label htmlFor={"s" + r.size}>
            {r.size === "all" ? "All" : r.size}
          </label>
        </Fragment>
      ))}
      <span className="sr-only" role="status">
        {row.lines} lines checked, {row.d} of {row.total} requests verified by
        the hybrid, {row.b} by B, {row.a} by A.
      </span>
      {readings.map((r) => (
        <section
          key={r.size}
          className="rfqPanel"
          id={"reading" + r.size}
          aria-labelledby={"name" + r.size}
        >
          <div className="reportLabel" id={"name" + r.size}>
            {r.size === "all"
              ? "All sizes"
              : r.size +
                (r.size === "1" ? " line" : " lines") +
                " per request"}{" "}
            &nbsp; / &nbsp; {r.total} held-out requests
          </div>
          <div className="head">
            <div>
              <span>Lines checked by hybrid</span>
              <strong>
                {r.lines}
                <small> / {r.lines}</small>
              </strong>
            </div>
            <div>
              <span>Requests verified by hybrid</span>
              <strong>
                {r.d}
                <small> / {r.total}</small>
              </strong>
            </div>
          </div>
          <div className="bars">
            {methods.map(([k, label]) => (
              <div key={k}>
                <span className="tag">{k.toUpperCase()}</span>
                <span>{label}</span>
                <span className="ratioTrack">
                  <b style={{ width: (100 * r[k]) / r.total + "%" }} />
                </span>
                <strong>
                  {r[k]} / {r.total}
                </strong>
              </div>
            ))}
          </div>
          <p className="take">{r.take}</p>
        </section>
      ))}
    </fieldset>
  );
}
export function OwnerStudy({ story }: { story: Story }) {
  const file = csv(evaluation);
  const { move, current, size, path } = useStory(story, "compare");
  return (
    <section
      id="investigation"
      className="rfqStudy"
      aria-labelledby="studyHeading"
    >
      <div className="kicker">OwnerPilot · Engineering investigation</div>
      <h2 className="rfqTitle" id="studyHeading">
        {story.title}
      </h2>
      {story.steps.map((s, i) => (
        <div
          key={s.id}
          tabIndex={-1}
          id={"reading-step-" + s.id}
          className="readStep"
          data-active={current.id === s.id}
        >
          {s.block === "comparison" ? (
            <>
              <Comparison size={size} select={(n) => move(s.id, n)} />
              <p>{s.text}</p>
            </>
          ) : (
            <>
              {i > 0 && <h3>{s.title}</h3>}
              <p className={i === 0 ? "lede" : ""}>{s.text}</p>
              {s.figure && (
                <Image
                  src={s.figure}
                  alt={s.description || ""}
                  width={700}
                  height={440}
                  unoptimized
                />
              )}
            </>
          )}
          {s.question && <strong className="prompt">{s.question}</strong>}
        </div>
      ))}
      <details>
        <summary>Check the numbers · recorded results and definitions</summary>
        <p>
          {overall.lines} lines checked across {overall.total} fictional
          requests. {overall.take}
        </p>
        <div className="scroll">
          <table>
            <caption>Held-out RFQs by number of lines per request</caption>
            <thead>
              <tr>
                {["Size", "Requests", "A", "B", "D", "Lines checked by D"].map(
                  (x) => (
                    <th scope="col" key={x}>
                      {x}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {readings.map((r) => (
                <tr key={r.size}>
                  <th scope="row">{r.size === "all" ? "All" : r.size}</th>
                  <td>{r.total}</td>
                  <td>
                    {r.a}/{r.total}
                  </td>
                  <td>
                    {r.b}/{r.total}
                  </td>
                  <td>
                    {r.d}/{r.total}
                  </td>
                  <td>
                    {r.lines}/{r.lines}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Size counts lines in one request. A (native batching), B
          (coverage-aware native) and D (bounded hybrid) show verified whole
          requests divided by requests tested. The final column counts
          individual line items. Each size group has twelve fictional requests.
          The comparison uses reported totals from the held-out evaluation. It
          cannot establish the effect of size on new requests. No model runs
          here.
        </p>
        {file ? (
          <a
            className="textlink"
            download="ownerpilot-groups.csv"
            href={"data:text/csv;charset=utf-8," + encodeURIComponent(file)}
          >
            Download five aggregate rows (CSV) ↓
          </a>
        ) : (
          <p>CSV withheld until redistribution permission is verified.</p>
        )}
      </details>
      <footer>
        <span>Phase 3.2 study · Fixed evaluation data</span>
        {story.steps
          .filter((s) => s.source)
          .map((s) => (
            <a key={s.id} href={s.source} target="_blank" rel="noreferrer">
              Read the evaluation on GitHub ↗
            </a>
          ))}
      </footer>
      <div role="status" className="sr-only">
        {current.title} · {current.text}
      </div>
      <div className="actions">
        {story.steps.map((s) => (
          <button
            key={s.id}
            aria-current={s === current ? "step" : undefined}
            onClick={() => {
              move(s.id);
              document.getElementById("reading-step-" + s.id)?.focus();
            }}
          >
            {s.title}
          </button>
        ))}
        <CopyStep path={path()} />
      </div>
    </section>
  );
}
