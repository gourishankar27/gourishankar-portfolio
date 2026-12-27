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
  const keys = Object.keys(registry);
  if (
    ids.length !== new Set(ids).size ||
    new Set(Object.values(registry).map((d) => d.model)).size !== keys.length
  )
    throw Error("Duplicate project or demo");
  if (keys.length !== ids.length || ids.length !== Object.keys(expected).length)
    throw Error("Incomplete registry");
  for (const id of ids) {
    const d = registry[id];
    if (!d || expected[id] !== d.model || !Object.hasOwn(models, d.model))
      throw Error("Incorrect demo for " + id);
  }
}
