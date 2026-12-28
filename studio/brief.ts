import { normalizeTechnology } from "../src/lib/technology";
import { actionsFor } from "../src/lib/facets";
import type { Doc } from "./model";
import { display } from "./claims";
export const site = "https://www.gshankar.me";
const city = "mission-x-citycar",
  arm = "vision-guided-diff-physics",
  drone = "autonomous-drone-navigation",
  rfq = "ownerpilot-ai-operating-copilot";
const prompts: Record<string, string> = {
  [city]: "Where does the route follower constrain the velocity command?",
  [arm]: "Why did a second contact change the cube’s lateral displacement?",
  [drone]: "How was a successful indoor landing defined?",
  [rfq]:
    "How can a request fail verification after every line has been checked?",
  "event-based-star-tracking":
    "What does the latency comparison leave unresolved about orientation?",
  "automated-goalie": "How would you test saves separately from detection?",
  "adaptive-digital-assistant": "Which checks still require a physical device?",
  "sp500-deep-learning-forecasting":
    "How did release dates affect historical evaluation?",
};
const normalize = (s: string) =>
  normalizeTechnology(s)
    .replace(/[^a-z0-9+*]+/g, " ")
    .trim();
const has = (text: string, t: string) =>
  (" " + text + " ").includes(" " + normalize(t) + " ");
export function library(docs: Doc[]) {
  // Restrict copied links to records already in the publication baseline.
  const publicDocs = docs.filter(
    (d) => d.approved && d.approved === d.live && d.rev === d.approved,
  );
  const find = (key: string) => publicDocs.find((x) => x.key === key)?.data;
  const render = (s: unknown) =>
    String(s || "").replace(/\{\{([\w-]+)(?::(\w+))?\}\}/g, (_, id, part) => {
      const m = find("measurement:" + id);
      return m ? display(m, part) : "No verified result";
    });
  return publicDocs
    .filter((d) => d.kind === "project")
    .flatMap((p) => {
      const id = p.id,
        demo = find("demo:" + id),
        proof = find("evidence:" + id);
      if (!demo || !proof) return [];
      const base = "/projects/" + id,
        terms = new Set(
          [
            String(demo.title),
            id,
            ...(demo.skills as string[]),
            ...(p.data.tech as string[]),
          ].map(normalize),
        );
      for (const d of publicDocs) {
        if (
          d.kind === "knowledge" &&
          String(d.data.source).split(/[?#]/)[0] === base
        )
          for (const t of d.data.terms as string[])
            if (!t.includes("{{") && t.length > 2) terms.add(normalize(t));
        if (
          d.kind === "node" &&
          ((d.data.projects as string[]).includes(id) ||
            terms.has(normalize(String(d.data.label))))
        )
          for (const t of [
            String(d.data.label),
            ...(d.data.aliases as string[]),
          ])
            terms.add(normalize(t));
      }
      const [path] = actionsFor(id, String(proof.source))[0];
      return [
        {
          id,
          title: String(demo.title),
          terms: [...terms].filter(Boolean),
          kind: String(proof.kind),
          contribution: render(demo.contribution),
          outcome: render(proof.headline || demo.result),
          scope: render(proof.scope || proof.label),
          link: site + base + path,
          source: site + base + "#" + proof.source,
          question: prompts[id] ?? "Which test would change your conclusion?",
        },
      ];
    });
}
export type Library = ReturnType<typeof library>;
export type Role = "ai" | "robotics";
export type Need = { text: string; project: string; gap: string };
export function brief(raw: string, items: Library) {
  const lines = raw
    .split(/[\n;•]+|\.\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const text = normalize(raw);
  const role: Role =
    /\b(ros 2|robotics|robot|robotic|control|autonomy|drone|navigation|mechanical)\b/.test(
      text,
    )
      ? "robotics"
      : "ai";
  const ranking = new Map(items.map((x) => [x.id, 0]));
  const needs = lines.map((line) => {
    const n = normalize(line),
      ros = has(n, "ros 2"),
      physical = /\b(hardware|physical|flight|landings?)\b/.test(n);
    const scored = items
      .map((item) => {
        let score = item.terms.reduce(
          (s, t) => s + (has(n, t) ? (t.includes(" ") ? 4 : 1) : 0),
          0,
        );
        if (item.id === city && (ros || /mission x|mecanum/.test(n)))
          score += 7;
        if (item.id === arm && /gazebo|contact|moveit|manipulat/.test(n))
          score += 9;
        if (item.id === drone && /\b(drone|landings?|flight)\b/.test(n))
          score += 9;
        if (
          item.id === rfq &&
          /\b(rfq|rfqs|procurement|ownerpilot|evaluation|llm|verification)\b/.test(
            n,
          )
        )
          score += 6;
        if (score) ranking.set(item.id, ranking.get(item.id)! + score);
        return { item, score };
      })
      .sort((a, b) => b.score - a.score);
    const match = scored[0]?.score ? scored[0].item : undefined;
    const missing =
      !match ||
      /locali[sz]ation|\byears?\b|certifi|security clearance|\b(slam|lidar|cuda|production scale|safety)\b/.test(
        n,
      ) ||
      (physical && (ros || match.kind !== "Hardware trial")) ||
      (/\b(error|accuracy|latency|measured|rate|saves?)\b/.test(n) &&
        !has(normalize(match.outcome), n));
    return {
      text: line,
      project: match?.id || "",
      gap: missing
        ? "No verified result"
        : "Related evidence only. Confirm scope.",
    };
  });
  // ROS interfaces, contact simulation and physical trials answer different questions.
  const preferred =
    role === "robotics"
      ? [city, arm, drone]
      : [rfq, "adaptive-digital-assistant", "sp500-deep-learning-forecasting"];
  const ranked = [...ranking]
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
  const candidates = has(text, "ros 2")
    ? [...preferred, ...ranked]
    : ranked.length
      ? [...ranked, ...preferred]
      : [];
  const ids = [...new Set(candidates)]
    .filter((id) => ranking.has(id))
    .slice(0, 3);
  return { needs, ids, role };
}
export function publicLinks(
  role: Role,
  ids: string[],
  items: Library,
  docs: Doc[],
) {
  const pdf = docs.find(
    (x) => x.key === "resume:" + role && x.live === x.approved && x.approved,
  )?.data.pdfPath;
  const profile = docs.find(
    (x) => x.key === "role:" + role && x.live === x.approved && x.approved,
  );
  return [
    ...(profile ? [site + "/work/" + role] : []),
    ...(typeof pdf === "string" && /^\/resumes\/[\w.-]+\.pdf$/.test(pdf)
      ? [site + pdf]
      : []),
    ...ids
      .slice(0, 3)
      .flatMap((id) => items.filter((x) => x.id === id).map((x) => x.link)),
  ];
}
