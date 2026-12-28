import { readFileSync, existsSync } from "node:fs";
import { join, extname, basename } from "node:path";
import { challenges } from "@/labs/challenges";
import { initial, type Model } from "@/labs/models";
import { parseMarkdown } from "@/content/adapter";
import { arm, marker, clean, type Kind, type Item, type Fields } from "./model";
import { hash, files, json, root, store, child } from "./paths";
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
  privateFolder = process.env.STUDIO_DRAFTS ??
    (process.env.STUDIO_OFFLINE === "1"
      ? ""
      : join(root, "../gourishankar-portfolio-phase-2-qa/private")),
) {
  const docs: Item[] = [],
    read = (file: string) => json("src/snapshot/" + file + ".json");
  function add(kind: Kind, id: string, data: Fields) {
    const text = JSON.stringify(data);
    const linked =
      id === arm || kind === "article" || id === "panda"
        ? text
            .replaceAll("0.817 mm", marker)
            .replaceAll('"0.817"', '"{{flange-error:number}}"')
        : text;
    try {
      docs.push(clean({ kind, id, data: JSON.parse(linked) }));
    } catch (e) {
      throw Error(kind + ":" + id + " " + String(e));
    }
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
    add("demo", id, {
      ...d,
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
    add("evidence", id, read("evidence")[m]);
  }
  add("measurement", "flange-error", {
    name: "Maximum terminal flange error",
    project: arm,
    value: 0.817,
    unit: "mm",
    definition:
      "Maximum terminal flange position error over successful simulated executions",
    conditions: "11 designated reachable goals with measured joint feedback",
    sampleSize: 11,
    dataset: "Controlled Phase 3 execution suite",
    environment: "Gazebo Harmonic · simulated Panda",
    source: "/projects/" + arm + "#execution",
    section: "Motion planning and trajectory execution",
    revision: "b78b33b",
    date: "",
    limitations:
      "Simulation only. No physical accuracy, arbitrary targets or object stopping claim.",
    classification: "Recorded simulation",
    verified: true,
    distribution: true,
  });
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
