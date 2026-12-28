export const hardwareTrial = "Hardware trial";
export function facets(
  catalog: Record<string, { model: string; skills: string[] }>,
  evidence: Record<string, { kind: string }>,
) {
  const ids: Record<string, string> = {
    arm: "panda",
    city: "city",
    drone: "drone",
    goalie: "goalie",
    sphere: "star",
    memory: "ada",
    rfq: "owner",
    forecast: "forecast",
  };
  return Object.entries(catalog)
    .filter(([, p]) => ids[p.model])
    .map(([project, p]) => ({
      id: ids[p.model],
      project,
      skills: p.skills,
      kind: evidence[p.model]?.kind || "",
    }));
}
