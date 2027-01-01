import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { routes } from "../src/lib/meta";
import { getAllProjects } from "../src/lib/projects";
import { catalog, demoFor } from "../src/labs/catalog";
import { resumes } from "../src/data/resumes";
import { readFileSync } from "node:fs";
const projects = getAllProjects();
const urls = [
  ...routes.map(([, url]) => url),
  ...projects.map((p) => "/projects/" + p.id),
];
const widths = [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
  [667, 375],
];
const project = (i: number) => urls[7 + i];
const errors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const found: string[] = [];
  errors.set(page, found);
  page.on("pageerror", (e) => found.push(e.message));
});
test.afterEach(({ page }) => {
  expect(errors.get(page)).toEqual([]);
});
async function visit(page: Page, url: string) {
  const response = await page.goto(url, { waitUntil: "domcontentloaded" });
  if (response) expect([200, 304], url).toContain(response.status());
  else expect(new URL(page.url()).hash).toBe(new URL(url, page.url()).hash);
  await expect(page.locator("h1")).toHaveCount(1);
  await page.waitForLoadState("load");
}
async function noOverflow(page: Page, url: string) {
  const diff = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.documentElement.scrollWidth - innerWidth;
  });
  expect
    .soft(diff, url + " at " + page.viewportSize()?.width)
    .toBeLessThanOrEqual(1);
}
test("15 pages, unique titles, metadata, JSON-LD, chapters and seven viewport sizes", async ({
  page,
}) => {
  const titles = new Set();
  for (const [i, url] of urls.entries()) {
    await visit(page, url);
    const title = await page.title();
    expect(title.length).toBeGreaterThan(4);
    titles.add(title);
    expect(
      new URL((await page.locator("link[rel=canonical]").getAttribute("href"))!)
        .href,
    ).toBe("https://www.gshankar.me" + url);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      url === "/"
        ? /\/share\/home\.jpg/
        : i >= 7
          ? new RegExp("/share/" + projects[i - 7].id + "\\.jpg")
          : /api\/og/,
    );
    await expect(page.locator("#nav [aria-current]")).toHaveCount(1);
    expect(
      await page
        .locator('script[type="application/ld+json"]')
        .evaluateAll(
          (list) => list.map((s) => JSON.parse(s.textContent!)).length,
        ),
    ).toBeGreaterThan(0);
    if (i >= 7) {
      const p = projects[i - 7];
      await expect(page.locator("h1")).toHaveText(demoFor(p.id).title);
      expect(
        await page
          .locator(".chapters>section")
          .evaluateAll((els) => els.map((e) => e.id)),
      ).toEqual(["case-study", ...p.sections!.map((s) => s.id)]);
      for (const l of p.links ?? [])
        await expect(
          page
            .locator('.detail :is(.links,.proofLinks) a[href="' + l.href + '"]')
            .first(),
        ).toBeAttached();
    }
    for (const [width, height] of widths) {
      await page.setViewportSize({ width, height });
      await noOverflow(page, url);
      if (url === "/") {
        await expect(page.locator(".photo img")).toBeInViewport();
        await expect(page.locator(".intro h1")).toBeInViewport();
        await expect(page.locator(".intro .cap")).toBeInViewport();
        await expect
          .poll(() =>
            page
              .locator(".photo img")
              .evaluate((e: HTMLImageElement) => e.naturalWidth),
          )
          .toBeGreaterThan(0);
      }
    }
  }
  expect(titles.size).toBe(urls.length);
});
test("navigation, history, search, URL tags, filtering, refresh, keyboard", async ({
  page,
  browserName,
}) => {
  await visit(page, "/");
  if (browserName === "webkit") await page.locator(".skip").focus();
  else await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  await expect(page.locator(".highlights a")).toHaveCount(3);
  await page.getByRole("link", { name: "Explore projects" }).click();
  const cards = page.locator(".cards .project");
  await expect(cards).toHaveCount(8);
  await page.getByRole("button", { name: "Robotics", exact: true }).click();
  await expect(cards).toHaveCount(4);
  await page.getByRole("button", { name: "Research" }).click();
  await expect(cards).toHaveCount(1);
  await page.goBack();
  await expect(cards).toHaveCount(4);
  await page.goForward();
  await expect(cards).toHaveCount(1);
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(cards).toHaveCount(1);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards).toHaveCount(8);
  await page.locator("#filter").pressSequentially("Ollama");
  await expect(cards).toHaveCount(2);
  await page.locator("#filter").fill("does-not-match-any-project-84721");
  await expect(page.getByRole("status")).toContainText("No matching");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.locator("summary").click();
  const select = page.getByLabel("Technology");
  const name = await select.locator("option").nth(1).textContent();
  await select.selectOption({ label: name! });
  await expect(cards).toHaveCount(
    projects.filter((p) => p.tech?.includes(name!)).length,
  );
  for (const [query, n] of [
    ["q=Ollama", 2],
    ["tags=ROS%202", 2],
    ["category=Robotics&featured=1", 4],
    ["q=OCR&category=AI%20Product%20Engineering", 1],
    ["featured=yes", 8],
    [
      "tags=ROS%202,Robotics",
      projects.filter((p) =>
        p.tags?.some((t) => ["ROS 2", "Robotics"].includes(t)),
      ).length,
    ],
    [
      "tags=Robotics&tags=ROS%202",
      projects.filter((p) =>
        p.tags?.some((t) => ["ROS 2", "Robotics"].includes(t)),
      ).length,
    ],
  ] as const) {
    await visit(page, "/projects?" + query);
    await expect(cards).toHaveCount(n);
  }
  await cards.first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#demo")).toBeVisible();
  await page.goBack();
  await expect(cards.first()).toBeVisible();
});
test("menu, Escape, theme, skills and local-only assistant", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, "/");
  await page.locator("#menu").click();
  await expect(page.locator("#nav")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu")).toBeFocused();
  await page.locator("#menu").click();
  await page.locator('#nav a[href="/education-skills"]').click();
  await expect(page.locator(".skills a")).toHaveCount(8);
  await page.getByRole("button", { name: "AI & ML" }).click();
  await page.locator(".skills a").first().click();
  await expect(page.locator("#demo")).toBeVisible();
  await page.locator(".theme").click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.keyboard.press("Control+k");
  const input = page.getByRole("searchbox", { name: "Question" });
  await expect(input).toBeFocused();
  await page.waitForLoadState("networkidle");
  const sent: string[] = [];
  page.on("request", (r) => {
    if (
      r.resourceType() === "fetch" ||
      r.resourceType() === "xhr" ||
      !r.url().startsWith("http://127.0.0.1")
    )
      sent.push(r.url());
  });
  await input.fill("Where have you used ROS 2?");
  await expect(page.locator('#answers a[href*="citycar"]')).toBeVisible();
  await expect(page.locator('#answers a[href*="physics"]')).toBeVisible();
  await input.fill("salary at Tata");
  await expect(page.locator("#answers")).toContainText("No match");
  await input.fill("robotics résumé");
  await expect(
    page.locator('#answers a[href="/about?resume=robotics#resume"]'),
  ).toBeVisible();
  expect(sent).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).not.toBeVisible();
});
test("deep links, file byte identity, redirects, 404, no drafts, OG, feeds", async ({
  request,
  page,
}) => {
  for (const r of resumes) {
    await visit(page, "/about?resume=" + r.id + "#resume");
    await expect(page.locator(".chosen")).toHaveAttribute("id", "r-" + r.id);
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('a[download="' + r.downloadFilename + '"]').click(),
    ]);
    expect(download.suggestedFilename()).toBe(r.downloadFilename);
    expect(readFileSync(await download.path())).toEqual(
      readFileSync("public" + r.pdfPath),
    );
  }
  for (const path of ["/resume.pdf", "/resume_oold.pdf", "/contact"]) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect([307, 308]).toContain(res.status());
    expect(res.headers().location).toContain(
      path === "/contact" ? "/about#contact" : "/about#resume",
    );
  }
  for (const path of [
    "/about#bio",
    "/about#contact",
    "/about#research",
    project(4) + "#navigation",
    ...projects.map((p) => "/projects/" + p.id + "#results"),
  ]) {
    await visit(page, path);
    await expect(page.locator("#" + path.split("#")[1])).toBeAttached();
  }
  for (const p of projects)
    for (const l of p.links ?? [])
      if (l.href.endsWith(".pdf")) {
        const pdf = await request.get(l.href);
        expect(pdf.status()).toBe(200);
        expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
      }
  for (const url of [
    "/projects/unknown-project",
    "/articles/why-the-cube-slid",
    "/articles/unknown",
  ])
    expect((await request.get(url)).status()).toBe(404);
  for (const url of [
    "/sitemap.xml",
    "/feed.xml",
    "/robots.txt",
    "/publications",
  ]) {
    const res = await request.get(url),
      text = await res.text();
    expect(res.status()).toBe(200);
    expect(text).not.toContain("why-the-cube-slid");
    if (url === "/sitemap.xml")
      for (const path of urls)
        expect(text).toContain("https://www.gshankar.me" + path + "</loc>");
  }
  const og = await request.get("/api/og?title=Projects");
  expect(og.headers()["content-type"]).toContain("image/png");
});
test("Models work with WebGL disabled, reduced motion, reset and keyboard", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "WebGL2RenderingContext", {
      value: undefined,
    });
    const get = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (key: string) {
        return key.includes("webgl") ? null : Reflect.apply(get, this, [key]);
      },
    });
  });
  const reading = page.locator("#reading"),
    note = page.locator("#note");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const key = (id: string, k: string) => page.locator("#" + id).press(k);
  for (const [i, p] of projects.entries()) {
    await visit(page, "/projects/" + p.id);
    // A key press can run before a server-rendered control accepts input.
    await expect(page.locator("#demo .reset")).toBeEnabled();
    const start = await reading.textContent();
    // ADA's chat is server rendered, then remounted by Reset. Compare the
    // transcript, evidence and pressed state without React's hydration markers.
    const stage = page.locator("#stage");
    const snapshot = () =>
      p.id === "adaptive-digital-assistant"
        ? stage.ariaSnapshot()
        : stage.innerHTML();
    const initialStage = await snapshot();
    switch (demoFor(p.id).model) {
      case "sphere":
        await key("fov", "End");
        await expect(reading).toHaveText("72 visible stars");
        await click("Sensor view");
        await expect(note).toContainText("Sensor view");
        await click("Inspect in 3D");
        await expect(page.getByText(/3D unavailable/)).toBeVisible({
          timeout: 15000,
        });
        await key("stage", "ArrowDown");
        break;
      case "rfq":
        await expect(reading).toHaveText("Missing price");
        await click("A");
        await expect(reading).toHaveText("Capacity mismatch");
        await click("C");
        await expect(note).toContainText("$272");
        await click("Approve draft");
        await expect(reading).toHaveText("Draft approved");
        await key("qty", "ArrowRight");
        await expect(note).toContainText("$340");
        await expect(reading).toHaveText("Ready for review");
        break;
      case "arm":
        await click("Flip elbow");
        await expect(note).toContainText("Elbow 66.6");
        await key("x", "End");
        await key("y", "Home");
        await expect(reading).toContainText("Beyond reach");
        break;
      case "memory":
        await expect(page.locator("#reading")).toContainText("local nursery");
        await click("Memory");
        await click("Approve");
        await click("MATLAB");
        await click("Ask ADA");
        await expect(reading).toContainText("Python");
        await click("Approve");
        await click("Ask ADA");
        await expect(reading).toContainText("MATLAB");
        await click("Forget");
        await click("Ask ADA");
        await expect(reading).toContainText("No approved");
        break;
      case "city":
        await click("Block route");
        await expect(reading).toContainText("18 steps");
        await click("Drive");
        await click("Clear walls");
        await expect(reading).toContainText("16 steps");
        await key("stage", "ArrowRight");
        await key("stage", "Space");
        break;
      case "drone":
        await click("Run landing");
        await expect(note).toContainText("Within");
        await key("k", "Home");
        await expect(note).toContainText("Outside");
        break;
      case "goalie":
        await key("noise", "Home");
        await click("Launch ball");
        await expect(reading).toContainText("0.0 px");
        break;
      case "forecast":
        await click("80%");
        await expect(reading).toContainText("4 / 15");
        break;
    }
    await click("Reset");
    await expect(reading, "Model " + i).toHaveText(start!);
    expect(await snapshot()).toEqual(initialStage);
  }
});
test("pointer, motion playback, pause, resume and unmount", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await visit(page, project(0));
  const stage = page.locator("#stage");
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + 100, box.y + 80);
  await page.mouse.down();
  await page.mouse.move(box.x + 160, box.y + 100, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator("#yaw")).not.toHaveValue("15");
  await page.getByRole("button", { name: "Rotate", exact: true }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Resume" }).click();
  await page.locator(".crumb a").click();
  await expect(page.locator(".cards")).toBeVisible();
});
test("no JS fallback, full content, server filters and resume links", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await visit(page, "/");
  await expect(page.locator(".intro")).toBeVisible();
  await visit(page, "/projects?q=Ollama");
  await expect(page.locator(".cards a")).toHaveCount(2);
  await visit(page, "/about?resume=robotics#resume");
  await expect(page.locator("[download]")).toHaveCount(2);
  for (const id of Object.keys(catalog)) {
    await visit(page, "/projects/" + id);
    await expect(page.locator("#stage svg")).toBeVisible();
    await expect(page.locator("#reading")).not.toBeEmpty();
    await expect(page.locator("#results")).toBeVisible();
  }
  await page.close();
});
test("axe WCAG scan all pages", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Chromium accessibility run");
  test.setTimeout(180000);
  for (const url of urls) {
    await visit(page, url);
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect
      .soft(
        report.violations.map((v) => [
          v.id,
          v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
        ]),
        url,
      )
      .toEqual([]);
  }
});
