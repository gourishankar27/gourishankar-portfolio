import type { Model } from "@/labs/models";
type Item = {
  kind:
    | "Recorded simulation"
    | "Recorded engineering experiment"
    | "Hardware trial"
    | "Source implementation";
  label: string;
  measurements?: [string, number, number, string];
  failure?: [string, string, string];
  source: string;
};
export const evidence: Record<Model, Item> = {
  arm: {
    kind: "Recorded simulation",
    label: "Gazebo · 20 original pushes, eight fresh confirmations",
    source: "controllability",
    failure: [
      "The commanded sideways motion barely reached the cube. Maximum absolute displacement was 0.582 mm, below the 3 mm requirement.",
      "The tool slid along the first face. Changing offsets and materials did not resolve the observed mismatch.",
      "A second contact face produced 18.448–27.801 mm of lateral displacement in mirrored setups. Force balance and general planar control remain open.",
    ],
  },
  sphere: {
    kind: "Recorded engineering experiment",
    label: "Representative three-second track · 372 batches",
    source: "evaluation",
    measurements: ["Mean batch latency", 8.47, 8.17, "ms"],
  },
  rfq: {
    kind: "Recorded engineering experiment",
    label: "Held-out fictional requests · 60 per configuration",
    source: "evaluation",
    measurements: ["Verified completions · hybrid / native B", 52, 56, "of 60"],
    failure: [
      "Source inspection alone could not establish completion. The selected hybrid covered 324 lines but completed only 52 requests.",
      "An independent oracle checked materialized facts and tool receipts. Even the 56-completion alternative missed the target of 57.",
      "Keep mandatory source reporting separate. The deterministic report passed all 60 held-out cases in its narrower task.",
    ],
  },
  memory: {
    kind: "Recorded engineering experiment",
    label: "Software checks per selected build · physical voice checks pending",
    source: "results",
  },
  city: {
    kind: "Source implementation",
    label: "ROS 2 navigation workflow · physical performance unmeasured",
    source: "navigation",
  },
  drone: {
    kind: "Hardware trial",
    label: "Parrot Mambo · 10 indoor trials · 5 cm tolerance",
    source: "results",
  },
  goalie: {
    kind: "Recorded engineering experiment",
    label: "Detector evaluation and hardware integration · no blocking rate",
    source: "hardware",
  },
  forecast: {
    kind: "Recorded engineering experiment",
    label: "Historical weekly evaluation · baseline and regime-aware model",
    source: "results",
    measurements: ["Directional accuracy", 57.9, 59.4, "%"],
  },
};
export function Evidence({ model }: { model: Model }) {
  const item = evidence[model],
    m = item.measurements;
  return (
    <div className="recorded">
      <b>{item.kind}</b> · {item.label}
      {m && (
        <figure>
          <figcaption>{m[0]} · first / second</figcaption>
          {[m[1], m[2]].map((v, i) => (
            <div key={i}>
              <i style={{ width: (60 * v) / Math.max(m[1], m[2]) + "%" }} />
              {v} {m[3]}
            </div>
          ))}
        </figure>
      )}
      <a href={"#" + item.source} className="textlink">
        Source &amp; conditions ↓
      </a>
    </div>
  );
}
export function Failure({ model }: { model: Model }) {
  const data = evidence[model].failure;
  return data ? (
    <section className="story" id="failure">
      <h2>What didn&apos;t work</h2>
      {data.map((text, i) => (
        <p key={i}>
          <strong>{["Observation", "Investigation", "Decision"][i]} · </strong>
          {text}
        </p>
      ))}
      <a className="textlink" href={"#" + evidence[model].source}>
        Review the experiment ↓
      </a>
    </section>
  ) : null;
}
