import { disciplines } from "./disciplines";
import { demoFor } from "@/labs/catalog";
import type { Project } from "@/types/project";
export type CardData = Pick<
  Project,
  "id" | "category" | "featured" | "title" | "summary" | "tech" | "tags"
> & { group: string; alias: string };
export function filters(sp: URLSearchParams) {
  return {
    discipline: sp.get("discipline") ?? "",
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
      disciplines[f.discipline].models.includes(demoFor(p.id).model)) &&
    (!f.featured || p.featured) &&
    [p.category, p.group, "All"].includes(f.category) &&
    (!f.tags.length || f.tags.some((t) => p.tags?.includes(t))) &&
    (!f.tech || p.tech?.includes(f.tech)) &&
    haystack.includes(f.q.trim().toLowerCase())
  );
}
