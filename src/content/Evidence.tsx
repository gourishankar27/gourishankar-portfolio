import type { Model } from "@/labs/models";
type Item = {
  kind:
    | "Recorded simulation"
    | "Recorded engineering experiment"
    | "Hardware trial"
    | "Source implementation";
  label: string;
  evaluation?: string;
  headline?: string;
  scope?: string;
  reference?: string;
  referenceLabel?: string;
  measurements?: [string, number, number, string];
  failure?: [string, string, string];
  source: string;
};
import items from "@/snapshot/evidence.json";
export const evidence = items as Record<Model, Item>;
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
      <a
        className="textlink"
        href={
          "#" + (model === "arm" ? "controllability" : evidence[model].source)
        }
      >
        Review the experiment ↓
      </a>
    </section>
  ) : null;
}
