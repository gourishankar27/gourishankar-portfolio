import {
  readFileSync,
  writeFileSync,
  existsSync,
  realpathSync,
  lstatSync,
} from "node:fs";
import { resolve, relative, join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
const repo = realpathSync(process.cwd());
const qa = realpathSync(
  process.env.STUDIO_QA ||
    resolve(repo, "../gourishankar-portfolio-phase-4-qa"),
);
if (!relative(repo, qa).startsWith(".." + sep))
  throw Error(
    "Choose a private QA directory outside this repository on this drive.",
  );
const page = join(qa, "index.html");
if (
  existsSync(page) &&
  (lstatSync(page).isSymbolicLink() ||
    !readFileSync(page, "utf8").includes("night-sky-gallery"))
)
  throw Error("Choose an unused report path");
const docs = pathToFileURL(join(repo, "docs/g-shankar-2.0/phase-4/")).href;
const same =
  existsSync(join(qa, "final.json")) &&
  readFileSync(join(qa, "before.json"), "utf8") ===
    readFileSync(join(qa, "final.json"), "utf8");
const sizes = [320, 390, 667, 768, 1024, 1440, 1920];
const pics = [
  ["Production", "Live home · before", "before-home"],
  ["Production", "Live home · after", "final-home"],
  ["Production", "Live projects · before", "before-projects"],
  ["Production", "Live projects · after", "final-projects"],
  ...Object.entries({
    dashboard: "Studio dashboard",
    publication: "Publication Manager",
    preparation: "Release preparation",
    compare: "A and B · featured order",
    validation: "Package validation",
    targets: "Deployment targets",
    history: "Publication history",
    cost: "Usage and estimates",
  }).map(([s, t]) => ["Studio", t, "screens/" + s]),
  ...Object.entries({
    reviewA: "Private simulation A",
    reviewB: "Private simulation B",
    restore: "Restore earlier release",
    progress: "Recovery in progress",
    restored: "Verified return to A",
    build: "Building local beta",
    failed: "Unexpected file blocked",
    simulated: "Verified local beta",
    "beta-local": "Beta · loopback only",
  }).map(([s, t]) => ["Rehearsal", t, "screens/" + s]),
  ...["public", "chromium", "firefox", "webkit"].flatMap((e) =>
    sizes.map((w) => [
      e === "public" ? "Candidate" : "Browsers",
      (e === "public" ? "Optimized home" : e) + " · " + w + " px",
      "screens/" + e + "-" + w,
    ]),
  ),
].filter((p) => existsSync(join(qa, p[2] + ".png")));
const tabs = ["All", ...new Set(pics.map((x) => x[0]))];
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="night-sky-gallery" content="private"><title>Night Sky · Publication review</title>
<style>*{box-sizing:border-box}body{margin:auto;max-width:1500px;padding:clamp(18px,4vw,70px);font:16px/1.55 "Segoe UI",sans-serif;color:#e4edf9;background:radial-gradient(ellipse 65% 530px at 80% 0,#193752,transparent),#060d16}h1{font-size:clamp(38px,5vw,73px);margin:5px 0;letter-spacing:-.045em}a{color:#96e1ef;text-underline-offset:5px}header span,small{font:13px monospace;letter-spacing:.08em;color:#89d8cd}p{margin:4px 0 20px;color:#bfccdd}nav,section{display:flex;flex-wrap:wrap;gap:12px 22px}section{gap:8px;margin:38px 0 18px}button{font:inherit;border-radius:22px;color:inherit;background:#0e1b2c;border:1px solid #32495b;padding:7px 19px;cursor:pointer}button[aria-pressed=true]{color:#062134;background:#a5e9ec}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,405px),1fr));gap:20px}main a{background:#0c1725;color:#fff;text-decoration:none;border-radius:15px;overflow:hidden;border:1px solid #263c4e}a:hover,button:hover,:focus-visible{outline:2px solid #b9ebff;outline-offset:4px}img{display:block;width:100%;height:260px;object-fit:cover;object-position:top;background:#0b1726}b{display:block;padding:15px 18px}small{display:block;margin-bottom:3px;text-transform:uppercase}</style>
<header><span>G SHANKAR &nbsp; / &nbsp; PHASE 04 &nbsp; / &nbsp; PRIVATE QA</span><h1>Publication review</h1>
<p>${same ? "Production checks matched before and after rehearsal." : "Compare the production captures manually."} All A, B and beta releases shown here ran locally. Select a frame to see it full size.</p>
<nav><a href="http://localhost:3400">Studio</a><a href="http://localhost:3401">Private preview</a><a href="http://localhost:3402">Candidate</a><a href="Hosting.html">Hosting guide</a><a href="${docs}REVIEW.md">Review notes</a><a href="${docs}ACCEPTANCE_MATRIX.md">Acceptance</a><a href="before.json">Before</a><a href="final.json">After</a></nav></header>
<section aria-label="Filter evidence">${tabs.map((t, i) => '<button aria-pressed="' + (i === 0) + '">' + t + "</button>").join("")}</section>
<main>${pics.map(([g, t, s]) => '<a data-kind="' + g + '" href="' + s + '.png"><img src="' + s + '.png" loading="lazy" alt=""><b><small>' + g + "</small>" + t + "</b></a>").join("")}</main>
<script>for(const b of document.querySelectorAll("button"))b.onclick=()=>{for(const t of document.querySelectorAll("button"))t.setAttribute("aria-pressed",String(b===t));for(const a of document.querySelectorAll("main a"))a.hidden=b.textContent!=="All"&&b.textContent!==a.dataset.kind}</script></html>`;
writeFileSync(page, html);
const guide = join(qa, "Hosting.html");
if (
  existsSync(guide) &&
  (lstatSync(guide).isSymbolicLink() ||
    !readFileSync(guide, "utf8").includes("night-sky-guide"))
)
  throw Error("Choose an unused guide path");
const content = renderToStaticMarkup(
  createElement(
    Markdown,
    null,
    readFileSync(new URL("PUBLISHING_GUIDE.md", docs), "utf8").replace(
      /^\uFEFF/,
      "",
    ),
  ),
).replace(/href="([A-Z_0-9]+\.md)"/g, 'href="' + docs + '$1"');
writeFileSync(
  guide,
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="night-sky-guide" content="private"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Night Sky · Private hosting on Windows</title>
<style>*{box-sizing:border-box}body{font:17px/1.68 "Segoe UI",sans-serif;background:radial-gradient(ellipse 66% 590px at 80% 0,#193850,transparent),#060d16;color:#d3e2f0;margin:auto;max-width:1000px;padding:clamp(18px,4vw,68px)}h1,h2{color:white;line-height:1.16;letter-spacing:-.035em}h1{font-size:clamp(34px,5vw,59px)}h2{border-top:1px solid #274056;margin-top:54px;padding-top:32px}a,code,header{color:#8ce6d9}header{font:14px monospace;letter-spacing:.1em}pre{margin:0;background:#0d1d2b;padding:19px;border-radius:0 0 10px 10px}code{white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.65 Consolas,monospace}pre code{color:#f1f7fd}button{cursor:pointer;padding:8px 14px;font:600 14px "Segoe UI",sans-serif;color:#061e25;background:#91e4d7;border:0;border-radius:6px}aside{display:flex;align-items:center;justify-content:space-between;color:#c4d7e9;padding:9px 12px;font:14px monospace;background:#193248;border-radius:10px 10px 0 0}li{margin:12px 0}button:focus-visible,a:focus-visible{outline:3px solid gold}</style>
<header>G SHANKAR   /   PRIVATE REVIEW   /   WINDOWS</header>
<main>${content}</main><a href="index.html">Local review gallery</a>
<script>document.querySelectorAll('pre').forEach((pre,i)=>{const bar=document.createElement('aside'),b=document.createElement('button');bar.textContent="PowerShell · "+(i+1);b.textContent="Copy commands";b.onclick=async()=>{try{await navigator.clipboard.writeText(pre.textContent);b.textContent="Copied"}catch{getSelection().selectAllChildren(pre);b.textContent="Press Ctrl+C"}};bar.append(b);pre.before(bar)})</script></html>`,
);
console.log(pics.length, "screenshots ·", page);
