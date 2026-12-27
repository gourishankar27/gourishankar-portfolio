import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  type Manifest,
  inspectText,
  privateMarkers,
  location,
} from "./package";
import type { Store } from "../db";
import { child } from "../paths";
export type ResponseData = {
  code: number;
  type: string;
  redirect: string;
  bytes: Buffer;
};
export type Reader = (path: string) => Promise<ResponseData>;
export const readURL =
  (origin: string, control?: string): Reader =>
  async (path) => {
    const url = new URL(path, origin);
    if (url.origin !== origin) throw Error("Unexpected destination");
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(18000),
      headers: control ? { "x-control": control } : {},
    });
    return {
      code: res.status,
      type: res.headers.get("content-type") || "",
      redirect: res.headers.get("location") || "",
      bytes: Buffer.from(await res.arrayBuffer()),
    };
  };
export const required = [
  "/",
  "/projects",
  "/release-id.txt",
  "/api/og",
  "/sitemap.xml",
  "/feed.xml",
];
export async function protection(read: Reader, paths: string[]) {
  for (const path of paths) {
    const { code, bytes, redirect } = await read(path);
    const login = /^https:\/\/(?:vercel\.com|auth\.vercel\.com)\//.test(
      redirect,
    );
    if (
      !(
        code === 401 ||
        code === 403 ||
        ([302, 303, 307, 308].includes(code) && login)
      ) ||
      bytes.includes("%PDF-") ||
      bytes.includes("Gourishankar Bansode")
    )
      throw Error("Anonymous protection failed for " + path);
  }
}
export async function verifyOutput(
  db: Store,
  m: Manifest,
  read: Reader,
  full = true,
) {
  const banned = privateMarkers(db.all());
  const checked: string[] = [];
  async function get(p: string, code = 200) {
    const r = await read(p);
    if (r.code !== code) throw Error("Unexpected HTTP status for " + p);
    inspectText(r.bytes.toString(), banned);
    checked.push(p);
    return r;
  }
  const marker = await get("/release-id.txt");
  if (marker.bytes.toString() !== m.id) throw Error("Release marker mismatch");
  for (const page of m.routes) {
    const r = await get(page),
      s = r.bytes.toString();
    if (
      !r.type.includes("text/html") ||
      !s.includes("<main") ||
      !s.includes("Gourishankar") ||
      !s.includes(m.flags.NEXT_PUBLIC_SITE_URL)
    )
      throw Error("Expected page content missing at " + page);
    if (
      m.target.environment !== "local" &&
      !/name="robots" content="[^"]*noindex/.test(s)
    )
      throw Error("Missing noindex");
    if (page === "/") {
      let pos = -1;
      for (const p of m.featured) {
        pos = s.indexOf('href="/projects/' + p + '"', pos + 1);
        if (pos === -1) throw Error("Featured order does not match release");
      }
    }
  }
  for (const f of m.assets) {
    if (!full && !/resumes\/|avatar\.jpg|fonts\/man.ttf/.test(f)) continue;
    const r = await get(f);
    if (
      createHash("sha256").update(r.bytes).digest("hex") !==
      m.upload["public" + f]?.hash
    )
      throw Error("Asset checksum mismatch for " + f);
  }
  for (const p of ["/resume.pdf", "/resume_oold.pdf"]) {
    const r = await get(p, 308);
    if (!r.redirect.endsWith("/about#resume"))
      throw Error("Legacy redirect mismatch");
  }
  for (const p of [
    "/studio",
    "/api/action",
    "/api/preview",
    "/projects/not-a-real-project",
    "/articles/unknown-public-entry",
  ])
    await get(p, 404);
  const image = await get("/api/og?title=Night%20Sky");
  if (!image.type.includes("image/png") || image.bytes.length < 3000)
    throw Error("Missing social image");
  if (!(await get("/sitemap.xml")).bytes.includes(m.flags.NEXT_PUBLIC_SITE_URL))
    throw Error("Sitemap origin mismatch");
  if (!(await get("/feed.xml")).bytes.includes("<rss"))
    throw Error("Feed unavailable");
  const robots = (await get("/robots.txt")).bytes.toString();
  if (m.target.environment === "beta" && /disallow:\s*\//i.test(robots))
    throw Error("Crawlers cannot read beta noindex");
  const copy = JSON.parse(
    readFileSync(
      child(location(db, m.id), "upload", "src/snapshot/home.json"),
      "utf8",
    ),
  );
  if (!checked.includes(copy.photo) && full) throw Error("Portrait missing");
  return checked.length;
}
export function reviewPaths(m: Manifest) {
  return [
    ...required,
    ...m.assets.filter(
      (f) =>
        f.startsWith("/resumes/") ||
        f === "/images/avatar.jpg" ||
        f === "/fonts/man.ttf",
    ),
    ...Object.keys(m.build)
      .filter((p) => p.endsWith(".js") && p.startsWith(".next/static/"))
      .slice(0, 1)
      .map((p) => "/" + p.replace(".next", "_next")),
  ];
}
export async function authenticatedBrowser(
  db: Store,
  origin: string,
  m: Manifest,
) {
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launchPersistentContext(
    join(db.dir, "review-browser"),
    { headless: false, acceptDownloads: false },
  );
  try {
    const p = await browser.newPage();
    await p.goto(origin, { timeout: 30000 });
    await p
      .locator("main h1")
      .filter({ hasText: /Gourishankar/ })
      .first()
      .waitFor({ timeout: 180000 });
    return await verifyOutput(
      db,
      m,
      async (path) => {
        const url = new URL(path, origin);
        if (url.origin !== origin) throw Error("Unknown verification host");
        const r = await browser.request.get(url.href, {
          maxRedirects: 0,
          timeout: 20000,
        });
        return {
          code: r.status(),
          redirect: r.headers().location || "",
          type: r.headers()["content-type"] || "",
          bytes: await r.body(),
        };
      },
      false,
    );
  } finally {
    await browser.close();
  }
}
