import { models, landing, offers, type Inputs } from "./models";
export function Sources({ s }: { s: Inputs["rfq"] }) {
  return (
    <div className="sources">
      <b>Fictional RFQ 04 · line 1</b>
      <p>
        “Please quote {s.qty} × {s.size} GB DDR5 modules.”
      </p>
      <p>
        Extracted · DDR5 / {s.size} GB / {s.qty} units
      </p>
      {offers.map(({ ram, price }, i) => (
        <p key={i} data-picked={s.offer === i}>
          {["A", "B", "C"][i]} · DDR5 {ram} GB ·{" "}
          {price ? "$" + price + " each" : "No price"} —{" "}
          {ram !== s.size ? "mismatch" : price ? "eligible" : "hold"}
        </p>
      ))}
    </div>
  );
}
export function ErrorPlot({ s }: { s: Inputs["drone"] }) {
  const ref = landing({ ...s, k: 6, integral: 32 }),
    current = landing(s);
  const top = Math.max(
    0.16,
    ...ref.map((v) => v.err),
    ...current.map((v) => v.err),
  );
  const y = (v: number) => 110 - (98 * v) / top;
  const plot = (p: typeof ref) =>
    p
      .map(
        ({ t, err }) =>
          (t === 0 ? "M" : "L") + (t * 54 + 32) + " " + y(err).toFixed(2),
      )
      .join(" ");
  return (
    <figure className="errorplot">
      <svg
        viewBox="0 0 480 140"
        role="img"
        aria-label={
          "Horizontal error, 0 to 8 seconds. Baseline ends at " +
          (ref[320].err * 100).toFixed(1) +
          " cm. Current finishes at " +
          (current[320].err * 100).toFixed(1) +
          " cm."
        }
      >
        <rect
          x="32"
          y={y(0.05)}
          width="432"
          height={110 - y(0.05)}
          fill="currentColor"
          opacity=".09"
        />
        <g fill="none" stroke="currentColor">
          <path d="M32 12V110H464" opacity=".5" />
          <path d={plot(ref)} strokeDasharray="4 5" strokeWidth="2" />
          <path d={plot(current)} stroke="var(--a)" strokeWidth="2.5" />
          <path d={"M32 " + y(0.05) + "H464"} strokeDasharray="2 4" />
          <path d="M248 12V110" opacity=".3" />
        </g>
        <circle
          cx={32 + 432 * s.progress}
          cy={y(current[Math.round(s.progress * 320)].err)}
          r="5"
          fill="var(--a)"
        />
        <g fill="currentColor" fontSize="13">
          <text x="1" y="15">
            {(100 * top).toFixed()}
          </text>
          <text x="2" y={y(0.05)}>
            5
          </text>
          <text x="32" y="130">
            0 s · tracking
          </text>
          <text x="248" y="130">
            4 s · descent
          </text>
          <text x="440" y="130">
            8 s
          </text>
        </g>
      </svg>
      <figcaption>
        Error in cm · dashed reference, solid trial. Shading marks the 5 cm
        tolerance.
      </figcaption>
    </figure>
  );
}
export function Weeks({ s }: { s: Inputs["forecast"] }) {
  const f = models.forecast(s),
    base = models.forecast({ gate: 57 });
  return (
    <details className="weeks">
      <summary>
        Weekly errors · mean absolute error {f.mae.toFixed(2)} pp
      </summary>
      <p>
        Amber rings mark a sign change from the 57% rule. Baseline mean absolute
        error {base.mae.toFixed(2)} percentage points.
      </p>
      <table>
        <caption>Fixed synthetic returns (%)</caption>
        <thead>
          <tr>
            {["Week", "Actual", "Before", "Now"].map((label) => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {f.pred.map((v, i) => (
            <tr key={i}>
              <th>{i + 1}</th>
              <td>{f.actual[i]}</td>
              <td>{base.pred[i].toFixed(2)}</td>
              <td>
                {v.toFixed(2)} {f.changed[i] ? "↕" : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
