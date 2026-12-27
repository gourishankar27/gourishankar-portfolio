import { existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { getAllProjects } from "../src/approved/related";
import { validateLabs } from "../src/labs/validate";
import { demoFor } from "../src/labs/catalog";
import { initial, renderModel } from "../src/labs/models";
import { resumes } from "../src/approved/resumes";
import answers from "../src/data/answers.json";
import { articles } from "../src/content/articles";
import { routes } from "../src/lib/meta";
import { experiences } from "../src/approved/experience";
import { evidence } from "../src/content/Evidence";
import { config, verify } from "../src/labs/configuration";
import { challenges } from "../src/labs/challenges";
const projects = getAllProjects();
assert.equal(
  new Set(Object.values(challenges).map((c) => c.id)).size,
  projects.filter((p) => !demoFor(p.id).template).length,
);
validateLabs(projects.map((p) => p.id));
const links = new Set<string>([
  ...routes.map((r) => r[1]),
  ...experiences.map((e) => "/experience#" + e.id),
  "/journal",
  "/about#resume",
  "/about#contact",
  "/about#research",
  ...articles.map((a) => "/articles/" + a.slug),
]);
for (const p of projects) {
  const url = "/projects/" + p.id;
  links.add(url);
  links.add(url + "#demo");
  const model = demoFor(p.id).model;
  const template = demoFor(p.id).template;
  assert.equal(challenges[model].project, template || p.id);
  if (config(p.id)) verify(config(p.id));
  const svg = renderModel(model, initial[model]).svg;
  assert(!/undefined|NaN|Infinity|<script/.test(svg));
  assert.equal(
    readFileSync(
      "public/figures/" + (template || p.id) + ".svg",
      "utf8",
    ).trim() === svg,
    true,
    "Run npm run figures for " + p.id,
  );
  assert(answers.some((a) => a.source.split("#")[0] === url));
  for (const s of p.sections ?? []) {
    assert(!links.has(url + "#" + s.id));
    links.add(url + "#" + s.id);
  }
  assert(links.has(url + "#results"));
  assert(
    links.has(url + "#" + (template ? "results" : evidence[model].source)),
  );
}
function check(url: string) {
  const clean = url.replace(/\?[^#]*/, "");
  if (clean.startsWith("https://")) {
    assert(URL.canParse(clean));
    return;
  }
  assert(
    links.has(clean) ||
      (/^\/(projects|resumes|figures|images)\//.test(clean) &&
        !clean.includes("..") &&
        existsSync("public" + clean) &&
        clean.split("/").at(-1)?.includes(".")),
    "Unknown URL " + url,
  );
}
for (const p of projects) {
  for (const l of p.links ?? [])
    check(l.href.startsWith("#") ? "/projects/" + p.id + l.href : l.href);
  if (p.coverImage) check(p.coverImage);
  for (const m of p.media ?? []) {
    check(m.src);
    assert(m.alt);
  }
}
for (const r of resumes) {
  check(r.pdfPath);
  assert.equal(
    readFileSync("public" + r.pdfPath)
      .subarray(0, 5)
      .toString(),
    "%PDF-",
  );
}
assert.equal(new Set(answers.map((a) => a.id)).size, answers.length);
for (const a of answers) check(a.source);
for (const a of articles) {
  for (const s of a.sources) check(s);
  for (const [, href] of a.body.matchAll(/\]\((\/[^)\s]+)/g)) check(href);
}
console.log(
  projects.length +
    " projects, model IDs, stills, case study anchors, media, PDFs, " +
    answers.length +
    " public answers, " +
    articles.length +
    " published articles verified.",
);
