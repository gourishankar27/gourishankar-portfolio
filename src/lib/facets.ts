export const hardwareTrial = "Hardware trial";
// Legacy snapshot keys and stable answer IDs belong to these projects alone.
// A simulation template carries parameters, never a citation or classification.
export const originals = {
  "vision-guided-diff-physics": ["arm", "panda"],
  "mission-x-citycar": ["city", "city"],
  "autonomous-drone-navigation": ["drone", "drone"],
  "automated-goalie": ["goalie", "goalie"],
  "event-based-star-tracking": ["sphere", "star"],
  "adaptive-digital-assistant": ["memory", "ada"],
  "ownerpilot-ai-operating-copilot": ["rfq", "owner"],
  "sp500-deep-learning-forecasting": ["forecast", "forecast"],
} as const;
export const original = (project: string) =>
  Object.hasOwn(originals, project)
    ? originals[project as keyof typeof originals]
    : undefined;
export type ProjectProof = {
  kind: string;
  source: string;
  label: string;
  evaluation?: string;
  scope?: string;
  headline?: string;
  reference?: string;
  referenceLabel?: string;
  failure?: string[];
};
export function projectProof(
  project: string,
  entry: { customEvidence?: ProjectProof },
  evidence: Record<string, ProjectProof>,
) {
  const legacy = original(project);
  const result = entry.customEvidence ?? (legacy && evidence[legacy[0]]);
  if (!result) throw Error("Missing project evidence for " + project);
  return result;
}
export function facets(
  catalog: Record<string, { skills: string[]; customEvidence?: ProjectProof }>,
  evidence: Record<string, ProjectProof>,
) {
  return Object.entries(catalog).map(([project, p]) => ({
    id: original(project)?.[1] ?? project,
    project,
    skills: p.skills,
    kind: projectProof(project, p, evidence).kind,
  }));
}
export type Highlight = {
  project: string;
  contribution?: string;
  outcome?: string;
  scope?: string;
  action?: string;
};
export function actionsFor(project: string, source: string) {
  const links: Record<string, [string, string][]> = {
    "vision-guided-diff-physics": [
      ["?step=slip#contact-story", "Inspect the contact failure"],
      ["?step=plot#contact-story", "Read the signed plot"],
      ["?step=fixture#contact-story", "Inspect the fixture"],
    ],
    "ownerpilot-ai-operating-copilot": [
      ["?step=compare&size=8#investigation", "Compare eight-line requests"],
      ["?step=compare&size=all#investigation", "Compare all requests"],
    ],
    "mission-x-citycar": [
      ["#navigation", "Explore the planner"],
      ["?example=left&mode=manual#kinematics", "Compare wheel commands"],
      [
        "?example=diagonal&mode=follower#kinematics",
        "Try the diagonal route command",
      ],
    ],
    "adaptive-digital-assistant": [["#demo", "Try memory controls"]],
    "autonomous-drone-navigation": [["#results", "Review the landing trials"]],
    "sp500-deep-learning-forecasting": [
      ["#results", "Inspect the historical evaluation"],
    ],
  };
  return [
    ...(Object.hasOwn(links, project) ? links[project] : []),
    ["#" + source, "Review the evidence"],
    ["#demo", "Try the experiment"],
  ].filter(([path], i, a) => a.findIndex((x) => x[0] === path) === i);
}
export function highlight(
  project: string,
  demo: { contribution: string; result: string; limit: string },
  proof: ProjectProof,
  entries: Highlight[] = [],
) {
  const item = entries.find((x) => x.project === project);
  const links = actionsFor(project, proof.source);
  const [link, label] = links.find((x) => x[0] === item?.action) ?? links[0];
  return {
    contribution: item?.contribution || demo.contribution.split(/(?<=\.) /)[0],
    outcome: item?.outcome || proof.headline || demo.result,
    scope: item?.scope || proof.scope || proof.label,
    category: proof.evaluation || proof.kind,
    link,
    label,
  };
}
