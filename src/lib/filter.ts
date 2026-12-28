import { hardwareTrial, original, projectProof } from "./facets";
import { disciplines } from "./disciplines";
import { demoFor } from "@/labs/catalog";
import type { Project } from "@/types/project";
import { technologyMatch } from "./technology";
import evidence from "@/snapshot/evidence.json";
export type CardData = Pick<
  Project,
  "id" | "category" | "featured" | "title" | "summary" | "tech" | "tags"
> & { group: string; alias: string };
export function filters(sp: URLSearchParams) {
  return {
    discipline: sp.get("discipline") ?? "",
    trials: sp.get("evidence") === "hardware-trials",
    q: sp.get("q") ?? "",
    category: sp.get("category") || "All",
    tech: sp.get("tech") ?? "",
    tags: [
      ...new Set(
        sp
          .getAll("tags")
          .flatMap((x) => x.split(","))
          .map((x) => x.trim())
          .filter(Boolean),
      ),
    ],
    featured: /^(1|true|yes)$/i.test(sp.get("featured") ?? ""),
  };
}
export function matches(p: CardData, f: ReturnType<typeof filters>) {
  const haystack = [
    p.title,
    p.summary,
    p.category,
    ...(p.tags ?? []),
    ...(p.tech ?? []),
    p.alias,
  ]
    .join(" ")
    .toLowerCase();
  return (
    (!Object.hasOwn(disciplines, f.discipline) ||
      (original(p.id)
        ? disciplines[f.discipline].models.some(
            (m) => m === original(p.id)?.[0],
          )
        : technologyMatch(p.group + " " + p.category, f.discipline))) &&
    (!f.trials ||
      projectProof(p.id, demoFor(p.id), evidence).kind === hardwareTrial) &&
    (!f.featured || p.featured) &&
    [p.category, p.group, "All"].includes(f.category) &&
    (!f.tags.length || f.tags.some((t) => p.tags?.includes(t))) &&
    (!f.tech || p.tech?.some((t) => technologyMatch(t, f.tech))) &&
    technologyMatch(haystack, f.q)
  );
}
