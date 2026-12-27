import { catalog, type Demo } from "./catalog";
import { models } from "./models";
// Independent contract. Do not derive expected mappings from the display order.
const expected: Record<string, string> = {
  "event-based-star-tracking": "sphere",
  "ownerpilot-ai-operating-copilot": "rfq",
  "vision-guided-diff-physics": "arm",
  "adaptive-digital-assistant": "memory",
  "mission-x-citycar": "city",
  "autonomous-drone-navigation": "drone",
  "automated-goalie": "goalie",
  "sp500-deep-learning-forecasting": "forecast",
};
export function validateLabs(
  ids: string[],
  registry: Record<string, Demo> = catalog,
) {
  const keys = Object.keys(registry).filter((k) => !registry[k].template);
  for (const [id, d] of Object.entries(registry))
    if (
      d.template &&
      (!ids.includes(id) ||
        expected[id] ||
        d.project !== id ||
        expected[d.template] !== d.model)
    )
      throw Error("Invalid reused template");
  if (
    ids.length !== new Set(ids).size ||
    new Set(keys.map((k) => registry[k].model)).size !== keys.length
  )
    throw Error("Duplicate project or demo");
  if (
    Object.keys(registry).length !== ids.length ||
    keys.length !== Object.keys(expected).length
  )
    throw Error("Incomplete registry");
  for (const id of ids) {
    const d = registry[id];
    if (
      !d ||
      expected[d.template || id] !== d.model ||
      !Object.hasOwn(models, d.model)
    )
      throw Error("Incorrect demo for " + id);
  }
}
