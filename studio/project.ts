import { evaluation } from "../src/lib/rfq";
import { facets, original } from "../src/lib/facets";
import { display, staleClaims } from "./claims";
import type { Store } from "./db";
import { type Doc, type Fields } from "./model";
import { health } from "./quality";
import { experiment, derivative, preset } from "./engineering";
import { targets } from "./import";
import { graph } from "./graph";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { child, write, blob, hash } from "./paths";
export type Snapshot = Record<string, unknown>;
export type Exported = {
  records: Snapshot;
  assets: Map<string, string>;
  docs: Doc[];
};
export function compose(
  db: Store,
  mode: "approved" | "draft" | "live" = "approved",
  selected = "",
): Exported {
  const withdrawn = new Set(
    db.db
      .prepare("SELECT key FROM withdrawals")
      .all()
      .map((x) => x.key),
  );
  const drafts = mode === "draft";
  const docs = db
    .all(drafts ? "rev" : mode === "live" ? "live" : "approved")
    .filter(
      (d) =>
        !withdrawn.has(d.key) &&
        (!drafts || d.state !== "archived" || d.key === selected),
    );
  const groups = (k: string) =>
    docs
      .filter((d) => d.kind === k)
      .sort(
        (a, b) => Number(a.data.order ?? 999) - Number(b.data.order ?? 999),
      );
  const find = (key: string) => docs.find((d) => d.key === key);
  const value = (key: string) => {
    const d = find(key);
    if (!d) throw Error("Missing " + key);
    return d.data;
  };
  if (!drafts) {
    const issues = [
      ...new Set([
        ...graph(docs).missing,
        ...health(docs).errors,
        ...(mode === "approved" ? staleClaims(db.all("live"), docs) : []),
      ]),
    ].filter((x) => !withdrawn.has(x.split(" → ")[1]));
    if (issues.length)
      throw Error("Unresolved references: " + issues.slice(0, 4).join(", "));
  }
  const records: Snapshot = {},
    assets = new Map<string, string>();
  for (const d of groups("media")) {
    if (d.data.category === "Raw dataset" || d.data.category === "Resume PDF")
      continue;
    if (!drafts && !d.data.distribution) throw Error("File rights unconfirmed");
    assets.set(String(d.data.path), String(d.data.webHash));
  }
  for (const d of groups("resume")) {
    const m = value("media:" + d.data.asset);
    if (m.format !== "pdf") throw Error("PDF required");
    assets.set(String(d.data.pdfPath), String(m.webHash));
  }
  for (const [kind, file] of Object.entries(targets)) {
    records[file] = groups(kind)
      .map(({ id, data }) => {
        const row = { ...data, id } as Fields;
        if (kind === "resume") {
          delete row.asset;
          delete row.notes;
        }
        if (
          kind === "knowledge" &&
          Array.from(
            JSON.stringify(data).matchAll(
              /\{\{([a-z0-9-]+)(?::(?:number|total|pct|space|words))?\}\}/g,
            ),
          ).some((x) => withdrawn.has("measurement:" + x[1]))
        )
          return null;
        return row;
      })
      .filter(Boolean);
  }
  const answers = records.answers as Fields[];
  for (const { id, data } of groups("project")) {
    const path = "/projects/" + id;
    if (!answers.some((x) => String(x.source).split("#")[0] === path))
      answers.push({
        id: "case-" + id,
        label: data.title,
        terms: [String(data.title).toLowerCase()],
        source: path,
        answer: "See this case study for the current evidence and limitations.",
      });
  }
  const catalog: Record<string, Fields> = {},
    evidence: Record<string, Fields> = {},
    settings: Record<string, Fields> = {};
  for (const d of groups("demo")) {
    const { defaults, bounds, access, documentation, ...item } = d.data;
    const challenge = find("challenge:" + d.id);
    if (!find("project:" + d.id) || !challenge) continue;
    const project = value("project:" + d.id);
    catalog[d.id] = {
      ...item,
      ...(project.template
        ? {
            template: project.template,
            project: d.id,
            customEvidence: value("evidence:" + d.id),
          }
        : {}),
      ...(project.art ? { art: project.art } : {}),
    };
    if (access !== item.hint) catalog[d.id].access = access;
    if (!drafts) experiment(docs, d.id);
    settings[d.id] = {
      ...challenge.data,
      defaults,
      bounds,
      access,
      documentation,
    };
    const m = original(d.id)?.[0];
    if (m) {
      evidence[m] = value("evidence:" + d.id);
    }
  }
  const articles = groups("article")
    .filter((d) => !drafts || d.key === selected || !selected || !!d.approved)
    .map((d) => {
      const { related, preset, dataset, ...fields } = d.data;
      void related;
      void preset;
      void dataset;
      return {
        ...fields,
        slug: d.id,
        status: "published",
        revision: d.rev,
        updatedAt: d.updated,
        publishedAt: fields.publishedAt || d.updated,
      };
    });
  if (!drafts)
    for (const d of groups("article")) {
      if (
        !d.data.body ||
        !d.data.sources ||
        (d.data.sources as string[]).length === 0 ||
        !(d.data.projectIds as string[]).length
      )
        throw Error("Incomplete article " + d.id);
    }
  const links = groups("article").map((d) => ({
    slug: d.id,
    related: d.data.related,
    preset: d.data.preset,
    dataset: d.data.dataset,
  }));
  const measurements = groups("measurement").map(({ id, data }) => ({
    id,
    ...data,
  }));
  for (const [kind, file] of [
    ["role", "roles"],
    ["story", "stories"],
  ]) {
    records[file] = groups(kind).map(({ id, data }) => {
      if (kind !== "story" || id !== "investigation") return { id, ...data };
      const study = (data.evaluation ?? evaluation) as typeof evaluation;
      return {
        id,
        ...data,
        evaluation: {
          ...study,
          permission: study.download === "verified" ? study.permission : "",
        },
      };
    });
  }
  function derive<T>(d: Doc, f: () => T) {
    try {
      return [f()];
    } catch (e) {
      if (!drafts || selected === d.key) throw e;
      return [];
    }
  }
  const extensions = {
    measurements,
    links,
    presets: groups("preset").flatMap((d) =>
      derive(d, () => ({
        id: d.id,
        project: d.data.project,
        name: d.data.name,
        description: d.data.description,
        token: preset(docs, d.data),
      })),
    ),
    datasets: groups("dataset").flatMap((d) =>
      derive(d, () => ({ id: d.id, ...derivative(db, docs, d.data) })),
    ),
  };
  Object.assign(records, {
    searchIndex: facets(
      catalog as Parameters<typeof facets>[0],
      evidence as Parameters<typeof facets>[1],
    ),
    catalog,
    evidence,
    settings,
    extensions,
    profile: value("profile:profile"),
    home: value("home:home"),
    theme: value("theme:theme"),
    routes: (value("navigation:menu").items as Fields[]).map((v) => [
      v.label,
      v.href,
    ]),
    seo: groups("seo").map((d) => d.data),
    constellation: groups("node").map((d) => ({ ...d.data, id: d.id })),
    published: articles,
  });
  // Expand references as plain text, never as executable source or unescaped JSON.
  const output = JSON.parse(JSON.stringify(records), (_, v) =>
    typeof v === "string"
      ? v.replace(
          /\{\{([a-z0-9-]+)(?::(number|total|pct|space|words))?\}\}/g,
          (_s, id, n) => {
            const found = measurements.find((m) => m.id === id);
            if (!found) {
              if (withdrawn.has("measurement:" + id)) return "withdrawn";
              if (drafts) return "[missing measurement]";
              throw Error("Missing measurement " + id);
            }
            return display(found, n);
          },
        )
      : v,
  );
  return { records: output, assets, docs };
}
export function emit(db: Store, dir: string, candidate = compose(db)) {
  const list: Record<string, string> = {};
  for (const [key, data] of Object.entries(candidate.records)) {
    const target =
      key === "published"
        ? "src/content/published.json"
        : key === "answers"
          ? "src/data/answers.json"
          : "src/snapshot/" + key + ".json";
    const file = child(dir, target);
    write(file, data);
    list[target] = hash(readFileSync(file));
  }
  for (const [url, digest] of candidate.assets) {
    const file = child(dir, "public" + url);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, blob(db.dir, digest), { flag: "wx" });
    list["public" + url] = digest;
  }
  return list;
}
