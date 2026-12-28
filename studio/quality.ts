import { actionsFor, type Highlight } from "../src/lib/facets";
import { expected, overall } from "../src/lib/rfq";
import { claimErrors } from "./claims";
import { described } from "./editorial";
import { graph } from "./graph";
import { type Doc, route } from "./model";
export function contrast(a: string, b: string) {
  const light = (c: string) =>
    [1, 3, 5]
      .map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
      .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [x, y] = [light(a), light(b)].sort((x, y) => y - x);
  return (x + 0.05) / (y + 0.05);
}
export function health(docs: Doc[]) {
  const { edges, missing } = graph(docs);
  const warnings: string[] = [],
    errors = [...missing],
    seen = new Set<string>(),
    paths = new Set([
      "/",
      "/about",
      "/experience",
      "/education-skills",
      "/achievements",
      "/publications",
      "/projects",
      "/journal",
      "/work/robotics",
      "/work/ai",
      "/contact",
      "/feed.xml",
      "/resume.pdf",
      "/resume_oold.pdf",
    ]);
  for (const d of docs) {
    if (["project", "article"].includes(d.kind)) paths.add(route(d));
    if (d.kind === "media") paths.add(String(d.data.path));
  }
  for (const d of described(docs)) {
    const v = d.data,
      warn = (m: string) => warnings.push(d.key + " · " + m),
      fail = (m: string) => errors.push(d.key + " · " + m);
    if (d.kind === "article") {
      if (
        !String(v.body).trim() ||
        !(v.projectIds as string[]).length ||
        !String(v.author).trim()
      )
        fail("Supply article, byline and related project");
      const sources = v.sources as string[];
      if (
        !sources.length ||
        sources.some(
          (s) =>
            !/^https:\/\/[^\s\\]+$/.test(s) && !paths.has(s.split(/[?#]/)[0]),
        )
      )
        fail("Check article citations");
      for (const m of String(v.body).matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g))
        if (!m[1].trim() || !paths.has(m[2]))
          fail("Check image and figure description");
      if (
        String(v.body)
          .split("\n")
          .some((line) => line.length > 900)
      )
        warn("Preview long paragraphs at mobile width");
      if (
        String(v.body)
          .replace(
            /\{\{[a-z0-9-]+(?::(?:number|total|pct|space|words))?\}\}/g,
            "",
          )
          .includes("{{")
      )
        fail("Malformed claim reference");
    }
    if (d.kind === "article") {
      for (const token of JSON.stringify(v).matchAll(
        /\{\{([a-z0-9-]+)(?::[a-z]+)?\}\}/g,
      )) {
        const m = docs.find((x) => x.key === "measurement:" + token[1]);
        if (m && !(v.projectIds as string[]).includes(String(m.data.project)))
          fail("Add the project for " + token[1] + " to the article");
      }
    }
    if (d.kind === "demo" && v.drive) {
      const diagram = String((v.drive as { diagram: string }).diagram);
      if (
        d.id !== "mission-x-citycar" ||
        !/^\/projects\/mission-x-citycar\/.*\.(svg|webp|png|jpg)$/.test(
          diagram,
        ) ||
        !docs.some(
          (x) =>
            x.kind === "media" &&
            x.data.path === diagram &&
            x.data.distribution,
        )
      )
        fail("Select a reviewed Mission-X diagram");
    }
    if (d.kind === "home" && v.journal) {
      for (const rec of v.journal as { project: string; section: string }[]) {
        const study = docs.find((x) => x.key === "project:" + rec.project);
        if (
          !(study?.data.sections as { id: string }[] | undefined)?.some(
            (x) => x.id === rec.section,
          )
        )
          fail("Choose a valid Journal section for " + rec.project);
      }
    }
    if (d.kind === "role")
      for (const r of (v.highlights ?? []) as Highlight[]) {
        const proof = docs.find((x) => x.key === "evidence:" + r.project);
        if (
          !(v.projects as string[]).includes(r.project) ||
          !proof ||
          (r.action &&
            !actionsFor(r.project, String(proof.data.source)).some(
              ([url]) => r.action === url,
            ))
        )
          fail("Choose a named link from this project");
      }
    if (d.kind === "role" && d.id !== v.resume)
      fail("Profile and résumé must match");
    if (d.kind === "story") {
      const steps = v.steps as Record<string, unknown>[];
      const required =
        d.id === "contact-story"
          ? ["predict", "slip", "fixture", "plot"]
          : ["coverage", "compare", "limits"];
      if (required.some((id) => !steps.some((s) => s.id === id)))
        fail("Preserve existing shared steps");
      if (d.id === "investigation") {
        if (
          steps.filter((s) => s.block === "comparison").length !== 1 ||
          !steps.some((s) => s.id === "compare" && s.block === "comparison")
        )
          fail("Keep one verified comparison");
        for (const k of Object.keys(expected) as (keyof typeof expected)[]) {
          const m = docs.find((x) => x.key === "measurement:rfq-" + k);
          if (
            !m ||
            m.data.value !== expected[k] ||
            m.data.denominator !==
              (k === "lines" ? overall.lines : overall.total) ||
            !steps.some((s) => s.source === m.data.source)
          )
            fail("Reconcile the " + k + " total and pinned evaluation");
        }
      }
    }
    if (d.kind === "story")
      for (const s of v.steps as Record<string, unknown>[]) {
        if (s.figure && !paths.has(String(s.figure)))
          fail("Missing approved story figure");
      }
    if (d.kind === "measurement") {
      for (const message of claimErrors(d)) fail(message);
      if (v.denominator && v.sampleSize !== v.denominator)
        fail("Reconcile sample size and denominator");
      if (
        /^\/[^?#]+\.[a-z0-9]+(?:$|[?#])/i.test(String(v.source)) &&
        !docs.some(
          (x) =>
            x.kind === "media" &&
            x.data.path === v.source &&
            x.data.distribution,
        )
      )
        fail("Check the local source and rights");
      if (!v.date || Date.parse(String(v.date)) < Date.now() - 31536000000)
        warn("Review the source date");
      if (d.rev !== d.live)
        warn("Recheck affected figures, answers and resume PDFs");
      if (!v.verified || !v.source) warn("Missing evidence");
    }
    if (d.kind === "media") {
      if (
        !edges.some((e) => e.target === d.key) &&
        !["fonts", "figures", "resumes"].includes(String(v.category))
      )
        warn("No explicit reference");
      if (["png", "jpg", "webp", "jpeg"].includes(String(v.format)) && !v.alt)
        warn("Library alt text missing. Verify contextual alt text.");
      if (Number(v.webBytes) > 20971520)
        warn(
          Number(v.webBytes) > 26214400
            ? "Above 25 MiB fallback cap"
            : "Above 20 MiB warning",
        );
    }
    if (
      d.kind === "theme" &&
      Math.min(
        contrast(String(v.accent), String(v.background)),
        contrast("#f5f6f4", String(v.background)),
        contrast("#b6c7d3", String(v.background)),
      ) < 4.5
    )
      fail("Text contrast below 4.5:1");
    if (
      d.kind === "project" &&
      !docs.some((x) => x.kind === "evidence" && x.id === d.id)
    )
      fail("Missing evidence");
    if (
      d.kind === "node" &&
      !(v.projects as string[]).length &&
      !docs.some(
        (x) =>
          x.kind === "project" &&
          [v.label, ...(v.aliases as string[])].some((term) =>
            JSON.stringify([x.data.tech, x.data.tags])
              .toLowerCase()
              .includes(String(term).toLowerCase()),
          ),
      )
    )
      warn("Check skill against technology aliases or link a project");
    if (["node", "seo"].includes(d.kind)) {
      for (const value of d.kind === "node" ? [v.label] : [v.path, v.title]) {
        const k = d.kind + ":" + String(value).toLowerCase();
        if (seen.has(k)) fail("Duplicate label, title or canonical path");
        seen.add(k);
      }
      if (d.kind === "node" && (v.related as string[]).includes(d.id))
        fail("Self-reference");
      if (d.kind === "seo" && !paths.has(String(v.path)))
        fail("No corresponding public page");
      if (d.kind === "seo" && v.sitemap && !v.index)
        warn("Noindex page omitted from sitemap");
    }
    if (
      d.kind === "skills" &&
      new Set((v.skills as string[]).map((x) => x.toLowerCase())).size !==
        (v.skills as string[]).length
    )
      warn("Duplicate skill");
    const links = JSON.stringify(v).matchAll(
      /"(?:href|link|src|image|photo|source|document|art|coverImage|pdf|poster)"\s*:\s*"(\/[^"]+)"|\]\((\/[^\s)]+)/g,
    );
    for (const m of links) {
      const path = (m[1] || m[2]).split(/[?#]/)[0];
      if (!paths.has(path)) fail("Unknown internal destination " + path);
    }
  }
  return { warnings, errors };
}
