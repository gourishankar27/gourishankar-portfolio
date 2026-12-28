export type Recommendation = { project: string; section: string };
export const recommended: Recommendation[] = [
  { project: "event-based-star-tracking", section: "measurement-model" },
  { project: "vision-guided-diff-physics", section: "controllability" },
  { project: "ownerpilot-ai-operating-copilot", section: "evaluation" },
];
export function recommendations(home: object) {
  return (home as { journal?: Recommendation[] }).journal ?? recommended;
}
