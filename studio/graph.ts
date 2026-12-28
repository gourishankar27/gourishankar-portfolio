import { type Item, keyOf, route } from "./model";
export type Edge = { source: string; target: string; reason: string };
export function graph(docs: Item[]) {
  const keys = new Set(docs.map(keyOf)),
    paths = new Map(
      docs
        .filter((d) => d.kind === "media")
        .map((d) => [String(d.data.path), keyOf(d)]),
    );
  const edges: Edge[] = [],
    missing: string[] = [];
  for (const d of docs) {
    const source = keyOf(d),
      v = d.data,
      text = JSON.stringify(v);
    function ref(target: string, reason: string) {
      if (source === target) return;
      if (keys.has(target)) edges.push({ source, target, reason });
      else missing.push(source + " → " + target);
    }
    for (const [field, kind] of Object.entries({
      featured: "project",
      project: "project",
      projectIds: "project",
      relatedProjectIds: "project",
      projects: "project",
      resume: "resume",
      resumes: "resume",
      asset: "media",
      preset: "preset",
      articles: "article",
      experience: "experience",
      related:
        d.kind === "node"
          ? "node"
          : d.kind === "project"
            ? "project"
            : "article",
      ...(d.kind === "article" ? { dataset: "dataset" } : {}),
    })) {
      const a = v[field];
      for (const x of Array.isArray(a)
        ? a
        : typeof a === "string" && a
          ? [a]
          : [])
        ref(kind + ":" + x, field);
    }
    if (d.kind === "home" && Array.isArray(v.journal))
      for (const r of v.journal)
        ref("project:" + r.project, "Journal recommendation");
    for (const match of text.matchAll(
      /\{\{([a-z0-9-]+)(?::(?:number|total|pct|space|words))?\}\}/g,
    ))
      ref("measurement:" + match[1], "Measurement token");
    for (const match of text.matchAll(
      /\/(projects|articles)\/([a-z0-9-]+)(?=[#?"\\)])/g,
    ))
      ref(
        (match[1] === "projects" ? "project:" : "article:") + match[2],
        "Internal link",
      );
    for (const [path, key] of paths)
      if (text.includes(path)) ref(key, "File reference");
    if (["demo", "challenge", "evidence"].includes(d.kind))
      ref("project:" + d.id, "Case study");
    if (d.kind === "project") {
      const figure = paths.get("/figures/" + (v.template || d.id) + ".svg");
      if (figure) ref(figure, "Project card and fallback");
      for (const node of docs.filter((x) => x.kind === "node")) {
        const set = JSON.stringify([v.tech, v.tags]).toLowerCase();
        if (
          [node.data.label, ...(node.data.aliases as string[])].some((t) =>
            set.includes(String(t).toLowerCase()),
          )
        )
          edges.push({
            source: keyOf(node),
            target: source,
            reason: "Technology match",
          });
      }
    }
    if (d.kind === "project")
      for (const kind of ["demo", "challenge"])
        ref(kind + ":" + d.id, "Experiment");
    if (d.kind === "measurement") {
      for (const r of docs)
        if (
          [
            "home",
            "role",
            "story",
            "resume",
            "knowledge",
            "article",
            "demo",
            "project",
            "dataset",
            "seo",
            "evidence",
          ].includes(r.kind) &&
          (r.id === v.project ||
            JSON.stringify(r.data).includes(String(v.project)))
        )
          edges.push({
            source: keyOf(r),
            target: source,
            reason:
              r.kind === "resume"
                ? "Review PDF manually"
                : r.kind === "demo"
                  ? "Scientific visualization"
                  : "Review linked claim",
          });
    }
    if (d.kind === "article")
      for (const r of docs)
        if (r.kind === "project" && (v.projectIds as string[]).includes(r.id))
          edges.push({
            source: keyOf(r),
            target: source,
            reason: "Related reading",
          });
    if (d.kind === "seo")
      for (const page of docs)
        if (
          route(page).split(/[?#]/)[0] === v.path &&
          page !== d &&
          page.kind !== "media"
        )
          ref(keyOf(page), "Metadata");
  }
  return {
    edges: [...new Map(edges.map((x) => [JSON.stringify(x), x])).values()],
    missing: [...new Set(missing)],
  };
}
