import { z } from "zod";
export const kinds = [
  "profile",
  "home",
  "theme",
  "navigation",
  "project",
  "demo",
  "challenge",
  "preset",
  "evidence",
  "measurement",
  "role",
  "story",
  "dataset",
  "article",
  "experience",
  "education",
  "skills",
  "node",
  "achievement",
  "publication",
  "resume",
  "media",
  "knowledge",
  "seo",
] as const;
export type Kind = (typeof kinds)[number];
export type Fields = Record<string, unknown>;
export type State = "draft" | "review" | "approved" | "archived" | "withdrawn";
export type Doc = {
  key: string;
  kind: Kind;
  id: string;
  rev: number;
  state: State;
  approved: number | null;
  live: number | null;
  prepared: number | null;
  updated: string;
  data: Fields;
};
export type Item = Pick<Doc, "kind" | "id" | "data">;
export const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .max(100);
const line = z.string().max(5000),
  name = line.trim().min(1),
  lines = z.array(line).max(500),
  ids = z.array(slug),
  color = z.string().regex(/^#[0-9a-f]{6}$/i),
  percent = z.number().int().min(0).max(100),
  position = z.object({
    x: percent,
    y: percent,
    zoom: z.number().min(100).max(200),
  }),
  path = z
    .string()
    .regex(/^\/(?!\/)[a-z0-9_./-]+$/i)
    .refine((s) => !s.includes(".."));
const str = z.string(),
  bool = z.boolean(),
  num = z.number(),
  pair = z.object({ label: name, href: name }),
  ordered = { order: num.optional() },
  associated = {
    ...ordered,
    projects: ids.optional(),
    document: line.optional(),
  };
const parameter = z.union([num, bool, z.array(num)]);
const settings = z.record(z.string(), parameter);
export const classes = [
  "Educational simulation",
  "Recorded simulation",
  "Physical hardware experiment",
  "Software evaluation",
  "Published research",
  "Benchmark",
  "Unverified draft",
] as const;
export const charts = [
  "Line",
  "Scatter",
  "Error",
  "Trajectory",
  "Comparison",
  "Histogram",
] as const;
export const specs = {
  profile: z.strictObject({
    name,
    role: name,
    affiliation: line,
    title: name,
    description: name,
    url: z.enum(["https://gshankar.me", "https://www.gshankar.me"]),
    email: z.email(),
    location: line,
    socials: z.object({ github: name, linkedin: name }),
    bio: name,
    biography: lines.optional(),
    organization: name.optional(),
  }),
  home: z.strictObject({
    intro: name,
    photo: path,
    alt: name,
    desktop: position,
    mobile: position,
    featured: ids.length(3).refine((a) => new Set(a).size === 3),
    journal: z
      .array(z.strictObject({ project: slug, section: slug }))
      .length(3)
      .refine((a) => new Set(a.map((r) => r.project)).size === 3)
      .optional(),
    actions: z.array(pair).length(3),
  }),
  navigation: z.strictObject({ items: z.array(pair).length(7) }),
  theme: z.strictObject({
    accent: color,
    background: color,
    density: num.int().min(0).max(320),
    intensity: percent,
    motion: percent,
    orbits: bool,
    branding: bool,
    spacing: num.min(90).max(112),
    font: z.enum(["Man", "Arial", "system-ui"]),
  }),
  project: z.strictObject({
    title: name,
    year: num.int().min(1900).max(2100),
    category: name,
    featured: bool.optional(),
    ...ordered,
    summary: name,
    role: line.optional(),
    tags: lines.optional(),
    tech: lines,
    highlights: lines.optional(),
    coverImage: line.optional(),
    coverAlt: line.optional(),
    metrics: z
      .array(z.object({ label: name, value: name, context: line.optional() }))
      .optional(),
    links: z.array(pair.extend({ type: name })).optional(),
    media: z
      .array(
        z.object({
          type: z.enum(["image", "video"]),
          src: path,
          alt: name,
          caption: line.optional(),
          poster: line.optional(),
        }),
      )
      .optional(),
    sections: z.array(
      z.object({
        id: slug,
        title: name,
        paragraphs: lines.optional(),
        bullets: lines.optional(),
      }),
    ),
    related: ids.optional(),
    art: line.optional(),
    template: slug.optional(),
  }),
  demo: z.strictObject({
    drive: z
      .strictObject({
        question: name.max(110),
        explanation: name.max(500),
        diagram: path,
        forward: name.max(24),
        left: name.max(24),
        spin: name.max(24),
        diagonal: name.max(24),
      })
      .optional(),
    model: slug,
    color,
    skill: name,
    title: name,
    area: name,
    cat: name,
    date: name,
    skills: lines,
    pitch: name,
    lab: name,
    hint: name,
    limit: name,
    contribution: name,
    result: line,
    defaults: settings,
    bounds: z.record(str, z.array(num)),
    documentation: line,
    access: line,
  }),
  challenge: z.strictObject({
    model: slug,
    title: name,
    objective: name,
    hint: name,
    explanation: name,
    start: settings,
    difficulty: name,
    failure: line,
    success: line,
    target: num.optional(),
  }),
  preset: z.strictObject({
    name,
    project: slug,
    parameters: settings,
    guided: bool,
    description: name,
  }),
  evidence: z.strictObject({
    label: name,
    source: slug,
    evaluation: name.optional(),
    headline: name.optional(),
    scope: name.optional(),
    reference: line.optional(),
    referenceLabel: line.optional(),
    kind: name,
    measurements: z.tuple([name, num, num, name]).optional(),
    failure: lines.length(3).optional(),
  }),
  role: z.strictObject({
    title: name,
    intro: name,
    resume: z.enum(["robotics", "ai"]),
    highlights: z
      .array(
        z.strictObject({
          project: slug,
          contribution: line.max(400).optional(),
          outcome: line.max(300).optional(),
          scope: line.max(400).optional(),
          action: line.optional(),
        }),
      )
      .max(3)
      .refine((a) => a.length === new Set(a.map((r) => r.project)).size)
      .optional(),
    projects: ids.length(3).refine((x) => new Set(x).size === 3),
  }),
  story: z.strictObject({
    evaluation: z
      .strictObject({
        rows: z
          .array(
            z.strictObject({
              size: num.int(),
              total: z.literal(12),
              a: num.int().min(0).max(12),
              b: num.int().min(0).max(12),
              d: num.int().min(0).max(12),
            }),
          )
          .length(5)
          .refine(
            (rows) =>
              rows
                .map((x) => x.size)
                .sort((a, b) => a - b)
                .join() === "1,2,4,8,12",
          ),
        target: num.int().min(0).max(60),
        download: z.enum(["withheld", "verified", "withdrawn"]),
        permission: line,
      })
      .optional(),
    title: name,
    project: slug,
    steps: z
      .array(
        z.strictObject({
          id: slug,
          title: name,
          text: name,
          source: line.optional(),
          question: line.optional(),
          block: z.enum(["text", "figure", "comparison", "diagram", "slip"]),
          figure: path.optional(),
          description: line.optional(),
        }),
      )
      .min(1)
      .max(20)
      .refine((a) => new Set(a.map((s) => s.id)).size === a.length),
  }),
  measurement: z.strictObject({
    denominator: num.int().positive().optional(),
    method: line.optional(),
    name,
    project: slug,
    value: num,
    unit: name,
    definition: line,
    conditions: line,
    sampleSize: num.int().min(0),
    dataset: line,
    environment: line,
    source: line,
    section: line,
    revision: line,
    date: line,
    limitations: line,
    classification: z.enum(classes),
    verified: bool,
    distribution: bool,
  }),
  dataset: z.strictObject({
    name,
    project: slug,
    unit: name,
    x: name,
    y: name,
    chart: z.enum(charts),
    asset: slug,
    limit: num.int().min(2).max(1000),
    missing: z.enum(["Reject", "Skip"]),
    timestamp: bool,
    distribution: bool,
    description: line,
  }),
  article: z.strictObject({
    title: name,
    author: name,
    summary: line.max(500),
    projectIds: ids,
    topics: lines,
    sources: lines,
    body: str.max(200000),
    correctionNote: line.optional(),
    related: ids.optional(),
    preset: line.optional(),
    dataset: line.optional(),
    publishedAt: str.nullable().optional(),
  }),
  experience: z.strictObject({
    ...associated,
    role: name,
    company: name,
    period: name,
    location: line.optional(),
    description: line.optional(),
    bullets: lines.optional(),
    tech: lines.optional(),
  }),
  education: z.strictObject({
    ...associated,
    school: name,
    degree: name,
    field: name,
    period: name,
    location: line.optional(),
    gpa: z.object({ value: line, scale: line }).optional(),
    details: line.optional(),
    highlights: lines.optional(),
  }),
  skills: z.strictObject({
    ...ordered,
    name,
    description: line.optional(),
    skills: lines,
    groups: lines.optional(),
    familiarity: lines.optional(),
  }),
  node: z.strictObject({
    ...ordered,
    label: name,
    aliases: lines,
    projects: ids,
    related: ids,
    experience: ids,
    articles: ids.optional(),
    category: line.optional(),
  }),
  achievement: z.strictObject({
    ...associated,
    title: name,
    issuer: line.optional(),
    date: line.optional(),
    description: line.optional(),
    link: line.optional(),
    tags: lines.optional(),
  }),
  publication: z.strictObject({
    ...associated,
    title: name,
    authors: name,
    venue: name,
    year: num.int().min(1900).max(2100),
    type: line.optional(),
    link: line.optional(),
    pdf: line.optional(),
    abstract: line.optional(),
    bibtex: line.optional(),
    pages: line.optional(),
    location: line.optional(),
  }),
  resume: z.strictObject({
    title: name,
    tabLabel: name,
    specialization: name,
    description: line,
    pdfPath: path,
    downloadFilename: name,
    technologies: lines,
    relatedProjectIds: ids,
    asset: slug,
    notes: line,
  }),
  media: z.strictObject({
    name,
    hash: z.string().regex(/^[a-f0-9]{64}$/),
    webHash: z.string().regex(/^[a-f0-9]{64}$/),
    path,
    bytes: num,
    webBytes: num,
    category: line,
    alt: line,
    caption: line,
    distribution: bool,
    format: name,
  }),
  knowledge: z.strictObject({
    label: name,
    terms: lines,
    answer: name,
    source: name,
    question: line.optional(),
    followUp: lines.optional(),
    projects: ids.optional(),
    articles: ids.optional(),
    resumes: ids.optional(),
  }),
  seo: z.strictObject({
    path: z.string().regex(/^\/[a-z0-9/-]*$/),
    title: name,
    description: name,
    index: bool,
    sitemap: bool,
    image: line,
    socialTitle: line,
    socialDescription: line,
  }),
};
export function clean(item: Item) {
  const { kind, id } = item;
  z.enum(kinds).parse(kind);
  slug.parse(id);
  const data: Fields = specs[kind].parse(item.data);
  function inspect(v: unknown, k = "") {
    if (typeof v === "string") {
      if (
        /(?:^|[\s("'])\s*(?:javascript|file|vbscript|data):(?:\/|[^\s])/i.test(
          v,
        ) ||
        /[a-z]:[\\/](?:Users|Project|Windows)[\\/]|-----BEGIN .*PRIVATE KEY|PRIVATE_SENTINEL_SECRET/i.test(
          v,
        )
      )
        throw Error("Unsafe value in " + k);
      if (
        v &&
        [
          "href",
          "reference",
          "src",
          "github",
          "linkedin",
          "photo",
          "image",
          "poster",
          "link",
          "pdf",
          "coverImage",
          "art",
          "document",
          "documentation",
          "sources",
        ].includes(k) &&
        !(
          /^(?:\/(?!\/)|#[\w-]|https:\/\/)/.test(v) &&
          !v.includes("..") &&
          !/[\\\s]/.test(v)
        )
      )
        throw Error("Use a local path or HTTPS in " + k);
    } else if (Array.isArray(v)) v.forEach((x) => inspect(x, k));
    else if (v && typeof v === "object")
      Object.entries(v).forEach(([key, x]) => inspect(x, key));
  }
  inspect(data);
  if (kind === "story" && data.evaluation && id !== "investigation")
    throw Error("The recorded groups belong to OwnerPilot only");
  if (kind === "story") {
    for (const row of data.steps as Fields[]) {
      if (
        row.source &&
        !/^https:\/\/[^\s\\]+$|^\/(?!\/)[\w/.?#=&-]+$/.test(String(row.source))
      )
        throw Error("Unsafe story source");
      if (row.block === "figure" && (!row.figure || !row.description))
        throw Error("Describe each story figure");
    }
  }
  if (
    kind === "media" &&
    ["csv", "json"].includes(String(data.format)) &&
    data.category !== "Raw dataset"
  )
    throw Error("Raw data must stay private");
  if (
    kind === "measurement" &&
    data.source &&
    !/^(?:\/(?!\/)|https:\/\/)/.test(String(data.source))
  )
    throw Error("Use an HTTPS document or internal source");
  if (
    kind === "knowledge" &&
    !/^\/(?!\/)[\w/.?#=&-]+$/.test(String(data.source))
  )
    throw Error("Use an internal citation");
  if (
    kind === "navigation" &&
    (data.items as { href: string }[])
      .map((x) => x.href)
      .sort()
      .join() !=
      "/,/about,/achievements,/education-skills,/experience,/projects,/publications"
  )
    throw Error("Keep the seven primary page destinations");
  if (
    ["experience", "education", "achievement", "measurement"].includes(kind)
  ) {
    const value = String(data.period || data.date || "");
    const years = value.match(/\b(?:19|20)\d{2}\b/g);
    if (
      value &&
      (!years ||
        years[0] > years.at(-1)! ||
        (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
          !z.iso.date().safeParse(value).success))
    )
      throw Error("Check the date range");
  }
  return { kind, id, data };
}
export function label(d: Item) {
  const v = d.data;
  return String(
    v.title || v.name || v.label || v.school || v.company || v.lab || d.id,
  );
}
export function keyOf(d: Item) {
  return d.kind + ":" + d.id;
}
export const now = () => new Date().toISOString();
export const arm = "vision-guided-diff-physics";
export const marker = "{{flange-error}}";
export function route(d: Item) {
  const { kind, id, data } = d;
  if (kind === "role") return "/work/" + id;
  if (kind === "story") return "/projects/" + data.project + "#" + id;
  if (
    [
      "project",
      "challenge",
      "demo",
      "preset",
      "measurement",
      "evidence",
      "dataset",
    ].includes(kind)
  )
    return (
      "/projects/" +
      String(data.project || id) +
      (kind === "project"
        ? ""
        : kind === "measurement"
          ? "#measurements"
          : kind === "dataset"
            ? "#datasets"
            : "#demo")
    );
  if (kind === "seo") return String(data.path);
  if (kind === "knowledge") return String(data.source);
  return (
    (
      {
        profile: "/about",
        resume: "/about?resume=" + id + "#resume",
        article: "/articles/" + id,
        education: "/education-skills",
        node: "/education-skills#connections",
        skills: "/education-skills#skills",
        experience: "/experience",
        achievement: "/achievements",
        publication: "/publications",
      } as Record<string, string>
    )[kind] || "/"
  );
}
