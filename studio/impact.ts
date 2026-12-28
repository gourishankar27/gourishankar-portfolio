import type { Store } from "./db";
import { route, type Doc } from "./model";
import { graph } from "./graph";
import { hash } from "./paths";
import { display } from "./claims";
export function reviewKey(db: Store) {
  return hash(
    JSON.stringify(
      db.all().map((d) => [d.key, d.rev, d.approved, d.live, d.state]),
    ),
  );
}
function fields(d: Doc | undefined, other: Doc | undefined) {
  if (!d) return "Absent";
  const data = d.data;
  if (d.kind === "measurement")
    return (
      display(data) +
      " · " +
      data.source +
      " · " +
      data.revision +
      " · " +
      data.conditions
    );
  if (d.kind === "resume")
    return data.title + " · revision " + d.rev + " · " + data.pdfPath;
  if (d.kind === "media")
    return (
      data.path +
      " · " +
      data.webBytes +
      " bytes · " +
      String(data.webHash).slice(0, 12)
    );
  return (
    Object.entries(data)
      .filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(other?.data[k]))
      .map(
        ([k, v]) => k + " · " + (typeof v === "string" ? v : JSON.stringify(v)),
      )
      .join("\n") || "No visible field changes"
  );
}
export function impact(db: Store) {
  const withdrawn = new Set(
    db.db
      .prepare("SELECT key FROM withdrawals")
      .all()
      .map((r) => r.key),
  );
  const old = db.all("live"),
    next = db.all("approved"),
    all = new Map([...old, ...next].map((x) => [x.key, x]));
  const edges = [...graph(old).edges, ...graph(next).edges];
  const pages: Record<
    string,
    { key: string; before: string; after: string; dependencies: string[] }[]
  > = {};
  for (const [key, d] of all) {
    const a = old.find((x) => x.key === key),
      b = next.find((x) => x.key === key);
    if (a?.rev === b?.rev) continue;
    const related = [
      ...new Set(edges.filter((e) => e.target === key).map((e) => e.source)),
    ];
    const affected = [d, ...related.map((x) => all.get(x)!)].filter(Boolean);
    const paths = new Set(affected.map((x) => route(x).split(/[?#]/)[0]));
    const project = d.kind === "project" ? d.id : d.data.project;
    if (project || d.kind === "evidence") {
      paths.add("/projects");
      for (const doc of next)
        if (
          ["role", "home"].includes(doc.kind) &&
          JSON.stringify(doc.data).includes(String(project || d.id))
        )
          paths.add(route(doc));
    }
    if (d.kind === "article") {
      for (const p of [
        "/journal",
        "/publications",
        ...(d.data.projectIds as string[]).map((x) => "/projects/" + x),
      ])
        paths.add(p);
      related.push("Search", "RSS", "Sitemap", "Social metadata");
    }
    if (d.kind === "media") related.push("Generated file · " + d.data.path);
    const row = {
      key,
      before: withdrawn.has(key)
        ? "Withdrawn · preview suppressed"
        : fields(a, b),
      after: fields(b, a),
      dependencies: related,
    };
    for (const path of paths) (pages[path] ??= []).push(row);
  }
  return {
    pages,
    token: reviewKey(db),
    excluded: db
      .all()
      .filter(
        (x) =>
          x.rev !== x.approved && !["withdrawn", "archived"].includes(x.state),
      ).length,
  };
}
