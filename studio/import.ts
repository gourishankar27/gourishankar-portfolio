import { original } from "../src/lib/facets";
import { readFileSync, existsSync } from "node:fs";
import { extname, basename } from "node:path";
import { challenges } from "@/labs/challenges";
import { initial, type Model } from "@/labs/models";
import { parseMarkdown } from "@/content/adapter";
import { linkPublic } from "./claims";
import { clean, type Kind, type Item, type Fields } from "./model";
import { hash, files, json, store, child } from "./paths";
export const identity = (path: string) => "file-" + hash(path).slice(0, 16);
export const targets = {
  project: "projects",
  education: "education",
  experience: "experiences",
  skills: "skillCategories",
  publication: "publications",
  achievement: "achievements",
  resume: "resumes",
  knowledge: "answers",
} as const;
export function seed(
  destination?: string,
  privateFolder = process.env.STUDIO_DRAFTS ?? "",
) {
  const docs: Item[] = [],
    read = (file: string) => json("src/snapshot/" + file + ".json");
  const measures = read("extensions").measurements as Fields[];
  function add(kind: Kind, id: string, data: Fields) {
    docs.push(clean(linkPublic({ kind, id, data }, measures)));
  }
  for (const key of ["home", "profile", "theme"] as const)
    add(key, key, read(key));
  add("navigation", "menu", {
    items: read("routes").map(([label, href]: string[]) => ({ label, href })),
  });
  for (const [kind, file] of Object.entries(targets))
    for (const { id, ...data } of file === "answers"
      ? json("src/data/answers.json")
      : read(file)) {
      if (kind === "resume")
        Object.assign(data, { asset: identity(data.pdfPath), notes: "" });
      add(kind as Kind, id, data);
    }
  read("constellation").forEach(({ id, ...data }: Fields, i: number) =>
    add("node", String(id ?? "star-" + (i + 1)), data),
  );
  for (const [id, d] of Object.entries(
    read("catalog") as Record<string, { model: Model }>,
  )) {
    const m = d.model,
      c = challenges[m],
      target = (
        {
          sphere: 60,
          forecast: 5,
          arm: 1,
          drone: 5,
          goalie: 16,
          city: 1,
        } as Partial<Record<Model, number>>
      )[m];
    const base = { ...d } as Fields;
    for (const key of ["template", "customEvidence", "project", "art"])
      delete base[key];
    add("demo", id, {
      ...base,
      defaults: initial[m],
      bounds: c.parameters,
      documentation: "",
      access: c.access,
    });
    add("challenge", id, {
      model: m,
      title: c.title,
      objective: c.objective,
      hint: c.hint,
      explanation: c.explanation,
      start: c.start,
      difficulty: "Guided",
      failure: "",
      success: "",
      ...(target ? { target } : {}),
    });
    add(
      "evidence",
      id,
      (d as Fields).customEvidence ?? read("evidence")[original(id)?.[0] ?? id],
    );
  }
  for (const { id, ...data } of measures) add("measurement", String(id), data);
  for (const { id, ...data } of read("roles")) add("role", id, data);
  for (const { id, ...data } of read("stories")) add("story", id, data);
  const seo: Fields[] = read("seo");
  for (const p of read("projects")) {
    const path = "/projects/" + p.id;
    add(
      "seo",
      p.id,
      seo.find((page) => page.path === path) ?? {
        path: "/projects/" + p.id,
        title: p.title,
        description: p.summary,
        index: true,
        sitemap: true,
        image: "",
        socialTitle: "",
        socialDescription: "",
      },
    );
  }
  for (const data of seo) {
    const path = String(data.path);
    if (!path.startsWith("/projects/"))
      add("seo", path.slice(1) || "home", data);
  }
  // Preserve Studio's original inventory without serving unused originals from Next.js.
  const archive = "docs/archive/legacy-media";
  const sources = new Map<string, string>();
  for (const dir of ["public", archive]) {
    for (const f of files(dir)) {
      if (f === "release-id.txt") continue;
      if (sources.has(f)) throw Error("Duplicate media path: " + f);
      sources.set(f, dir);
    }
  }
  for (const f of [...sources.keys()].sort()) {
    const path = "/" + f,
      b = readFileSync(child(sources.get(f)!, f)),
      digest = destination ? store(destination, b) : hash(b);
    add("media", identity(path), {
      name: basename(f),
      path,
      hash: digest,
      webHash: digest,
      bytes: b.length,
      webBytes: b.length,
      category: f.split("/")[0],
      format: extname(f).slice(1),
      alt: "",
      caption: "",
      distribution: true,
    });
  }
  if (privateFolder && existsSync(privateFolder))
    for (const f of files(privateFolder).filter((x) => x.endsWith(".md"))) {
      const a = parseMarkdown(readFileSync(child(privateFolder, f), "utf8"));
      add("article", a.slug, {
        title: a.title,
        author: a.author,
        topics: a.topics,
        summary: a.summary,
        sources: a.sources,
        body: a.body,
        projectIds: a.projectIds,
        publishedAt: null,
      });
    }
  return docs;
}
export function counts(docs: Item[]) {
  const counts: Record<string, number> = {};
  for (const d of docs) counts[d.kind] = (counts[d.kind] || 0) + 1;
  return counts;
}
