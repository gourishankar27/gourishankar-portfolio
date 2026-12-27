// Private review materials must stay outside public HTML, route payloads, search, scripts and feeds.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
const read = (p) => readFileSync(p, "utf8");
const withdrawn = JSON.parse(read("content/withdrawn.json"));
const published = JSON.parse(read("src/content/published.json"));
const blocked = [...withdrawn];
if (!published.some((a) => a.slug === "why-the-cube-slid"))
  blocked.push(
    "why-the-cube-slid",
    "Why my simulated robot pushed forward and barely sideways",
  );
for (const [slug, title] of [
  [
    "why-the-cube-slid",
    "Why My Simulated Robot Pushed Forward and Barely Sideways",
  ],
  [
    "orientation-using-stars",
    "How Spacecraft Determine Their Orientation Using Stars",
  ],
  [
    "quote-human-review",
    "When an AI-Generated Quote Should Stop for Human Review",
  ],
]) {
  if (!published.some((a) => a.slug === slug)) blocked.push(slug, title);
}
let count = 0;
for (const root of [".next/static", ".next/server/app", "public"]) {
  for (const path of readdirSync(root, { recursive: true })) {
    if (!/\.(html|js|json|txt|xml|rsc|body|css|svg)$/.test(path)) continue;
    if (!statSync(join(root, path)).isFile()) continue;
    const text = read(join(root, path));
    for (const slug of blocked)
      assert(!text.includes(slug), "Private material in " + path);
    assert(
      !/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|ghp_[a-zA-Z0-9]{36}|sb_secret_[A-Za-z0-9_-]{20,}/.test(
        text,
      ),
      "Unexpected sensitive value in " + path,
    );
    count++;
  }
}
console.log(
  count +
    " built and public files checked for withdrawn articles, private draft markers and credential patterns.",
);
