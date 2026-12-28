import { z } from "zod";
import { parse } from "csv-parse/sync";
import { blob } from "./paths";
import { type Item, slug, type Fields, type Doc, clean } from "./model";
import type { Store } from "./db";
import { verify, checkedToken, type Settings } from "@/labs/configuration";
import { challengeFor } from "@/labs/challenges";
import { type Model, type Inputs } from "@/labs/models";
const required = z.string().trim().min(1);
export const wizard = z.strictObject({
  id: slug,
  title: required,
  category: required,
  year: z.number().int(),
  summary: required,
  tech: z.array(required).min(1),
  contribution: required,
  architecture: required,
  method: required,
  results: required,
  lessons: required,
  source: z.string(),
  template: slug,
  description: required,
});
export function newProject(db: Store, input: unknown, copy?: string) {
  const a = wizard.parse(input),
    { id, title, category, tech, year, summary, template } = a;
  if (id === "new" || db.all().some((d) => d.id === id && d.kind === "project"))
    throw Error("Choose a unique, permanent project ID");
  if (db.all().some((d) => d.key === "knowledge:" + id))
    throw Error("That ID is already a search alias");
  const source = db.get("project:" + template),
    demo = db.get("demo:" + template),
    challenge = db.get("challenge:" + template);
  if (source.data.template) throw Error("Use an original experiment");
  const behavior = { ...demo.data };
  delete behavior.drive;
  const sections = [
    ["problem", "Problem statement", summary],
    ["contribution", "My contribution", a.contribution],
    ["architecture", "Architecture", a.architecture],
    ["method", "Methodology", a.method],
    ["results", "Results and limitations", a.results],
    ["lessons", "Failures and lessons", a.lessons],
  ].map(([id, title, text]) => ({ id, title, paragraphs: [text] }));
  const items: Item[] = [
    {
      kind: "project",
      id,
      data: {
        title,
        category,
        year,
        tech,
        summary,
        template,
        featured: false,
        order: db.all().filter((x) => x.kind === "project").length,
        sections,
        links: a.source
          ? [{ type: "docs", label: "Supporting material", href: a.source }]
          : [],
        related: [],
        art: "",
      },
    },
    {
      kind: "demo",
      id,
      data: {
        ...behavior,
        limit:
          "Illustrative model only. This example does not establish measured performance for this project.",
        title,
        date: String(year),
        skills: tech,
        skill: tech[0],
        area: category,
        cat: category,
        pitch: summary,
        contribution: a.contribution,
        result: a.results,
      },
    },
    { kind: "challenge", id, data: challenge.data },
    {
      kind: "evidence",
      id,
      data: {
        kind: "Source implementation",
        label: "Source implementation only. No physical trials established.",
        headline: a.results,
        scope: "Software example only. No physical validation supplied.",
        evaluation: "Source implementation",
        source: "results",
      },
    },
    {
      kind: "knowledge",
      id,
      data: {
        label: title,
        terms: [title.toLowerCase(), ...tech.map((x) => x.toLowerCase())],
        source: "/projects/" + id + "#results",
        answer: summary,
      },
    },
    {
      kind: "seo",
      id,
      data: {
        path: "/projects/" + id,
        title,
        description: a.description,
        index: true,
        sitemap: true,
        image: "",
        socialTitle: "",
        socialDescription: "",
      },
    },
  ];
  // The wizard can prefill identity and skills, never another project's claims.
  if (copy) db.get("project:" + slug.parse(copy));
  return db.save(
    items.map((x) => ({ ...x, base: 0 })),
    "New project package",
  );
}
export function experiment(docs: Item[], id: string) {
  const get = (kind: string) =>
    docs.find((d) => d.id === id && d.kind === kind)?.data;
  const demo = get("demo"),
    task = get("challenge");
  if (!demo || !task || demo.model !== task.model)
    throw Error("Missing or mismatched challenge for " + id);
  const settings = {
    ...task,
    defaults: demo.defaults,
    bounds: demo.bounds,
    documentation: demo.documentation,
    access: demo.access,
  } as unknown as Settings;
  const mapped = challengeFor(settings.model)?.project;
  if (mapped !== (get("project")?.template || id))
    throw Error("Incorrect model mapping for " + id);
  return { ...verify(settings), settings };
}
export function preset(docs: Item[], data: Fields) {
  const { settings: s } = experiment(docs, String(data.project));
  const m = s.model as Model,
    params = data.parameters as Fields;
  if (Object.keys(params).some((k) => !(k in s.bounds)))
    throw Error("Unknown preset parameter");
  const values = { ...s.defaults, ...params } as Inputs[Model];
  return checkedToken(m, values, !!data.guided);
}
export function table(db: Store, d: Doc) {
  const raw = blob(db.dir, d.data.hash).toString("utf8");
  const rows: Fields[] =
    d.data.format === "json"
      ? JSON.parse(raw)
      : parse(raw, { columns: true, bom: true, skip_empty_lines: true });
  if (
    !Array.isArray(rows) ||
    rows.length < 2 ||
    rows.length > 100000 ||
    rows.some((r) => !r || Array.isArray(r) || typeof r !== "object")
  )
    throw Error("Use 2–100,000 tabular records");
  const keys = Object.keys(rows[0]);
  if (
    keys.length > 100 ||
    keys.some((k) => !k || Object.hasOwn(Object.prototype, k))
  )
    throw Error("Invalid column headers");
  return { rows, keys };
}
export function derivative(db: Store, docs: Doc[], data: Fields) {
  const d = docs.find((x) => x.key === "media:" + data.asset);
  if (!d || d.data.category !== "Raw dataset")
    throw Error("Select a CSV or JSON dataset");
  const { rows, keys } = table(db, d);
  const { x, y, limit } = data as { x: string; y: string; limit: number };
  if (!keys.includes(x) || !keys.includes(y) || x === y)
    throw Error("Select two different columns");
  const points: number[][] = [];
  for (const row of rows) {
    const pair = [row[x], row[y]];
    if (pair.some((v) => v == null || String(v).trim() === "")) {
      if (data.missing === "Skip") continue;
      throw Error("Missing sample");
    }
    const nums = pair.map((v) =>
      typeof v === "string" || typeof v === "number" ? Number(v) : NaN,
    );
    if (!nums.every(Number.isFinite)) throw Error("Use finite numeric samples");
    if (data.timestamp && points.length && nums[0] <= points.at(-1)![0])
      throw Error("Timestamps must increase");
    points.push(nums);
  }
  if (points.length < 2) throw Error("Not enough samples");
  const n = Math.min(points.length, limit);
  return {
    name: data.name,
    project: data.project,
    unit: data.unit,
    x,
    y,
    chart: data.chart,
    description: data.description,
    points: Array.from(
      { length: n },
      (_, i) => points[Math.round((i * (points.length - 1)) / (n - 1))],
    ),
  };
}
export function verifyDoc(db: Store, item: Doc) {
  clean(item);
  const docs = db.all();
  if (["project", "demo", "challenge"].includes(item.kind))
    experiment(docs, item.id);
  if (item.kind === "dataset") derivative(db, docs, item.data);
  if (item.kind === "preset") preset(docs, item.data);
}
