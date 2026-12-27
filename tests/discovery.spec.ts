import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { disciplines } from "../src/lib/disciplines";
test("Journal and private boundaries, skill links, discipline and follow-up", async ({
  page,
  request,
}) => {
  await page.goto("/publications", { waitUntil: "networkidle" });
  await page
    .getByRole("link", { name: /Engineering Journal/ })
    .first()
    .click();
  await expect(page.locator("h1")).toHaveText("Engineering Journal");
  await expect(page.locator("main")).toContainText("No articles");
  for (const slug of [
    "orientation-using-stars",
    "quote-human-review",
    "why-the-cube-slid",
  ]) {
    expect((await request.get("/articles/" + slug)).status()).toBe(404);
    for (const url of [
      "/journal",
      "/feed.xml",
      "/sitemap.xml",
      "/publications",
      "/",
    ])
      expect(await (await request.get(url)).text()).not.toContain(slug);
  }
  await page.goto("/education-skills#connections", {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "List view" }).press("Enter");
  await page.getByLabel("Find a skill").fill("ros2");
  await expect(page.locator(".starResult a[href$='#demo']")).toHaveCount(2);
  await page.getByLabel("Skill project category").selectOption("AI");
  await expect(page.locator("#connections")).toContainText(
    "No matching skills",
  );
  await page.getByRole("button", { name: "Clear search" }).click();
  await page.getByRole("button", { name: "C++", exact: true }).click();
  await expect(page.locator(".starResult")).toContainText("Manipulation");
  await page.goto("/projects", { waitUntil: "networkidle" });
  for (const [key, d] of Object.entries(disciplines)) {
    await page.getByLabel("Discipline").selectOption(key);
    await expect(page.locator(".cards a")).toHaveCount(d.models.length);
    await expect(page).toHaveURL(new RegExp("discipline=" + key));
  }
  await page.reload();
  await expect(page.locator(".cards a")).toHaveCount(4);
  await page.keyboard.press("Control+k");
  await page
    .getByLabel("Question", { exact: true })
    .fill("show a robotics demo");
  await expect(page.locator("#answers a[href$='#demo']")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Robotics resume", exact: true })
    .click();
  await expect(page.locator("#answers a[download]")).toHaveCount(1);
});
test("Challenge and journal WCAG, viewport fit and console", async ({
  page,
  browserName,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 160));
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (const path of [
    "/journal",
    "/education-skills",
    "/projects/mission-x-citycar",
    "/projects/event-based-star-tracking",
    "/projects/vision-guided-diff-physics",
  ]) {
    await page.goto(path, { waitUntil: "networkidle" });
    if (path.startsWith("/projects/"))
      await page
        .getByRole("button", { name: "Challenge", exact: true })
        .click();
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [667, 375],
      [768, 1024],
      [1024, 768],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      expect
        .soft(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          path + width,
        )
        .toBeLessThanOrEqual(1);
    }
    if (browserName === "chromium") {
      const report = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect
        .soft(
          report.violations.map((v) => [
            v.id,
            v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
          ]),
          path,
        )
        .toEqual([]);
    }
  }
  expect(errors).toEqual([]);
});

test("Magnified phone keeps header actions and research links within reach", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/event-based-star-tracking", {
    waitUntil: "networkidle",
  });
  await page.evaluate(() => (document.body.style.zoom = "2"));
  await page.locator("#menu").click();
  await expect(page.locator("#nav")).toBeVisible();
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
  }
});
