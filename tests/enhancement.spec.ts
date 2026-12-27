import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { routes } from "../src/lib/meta";

test("Touch map, arm and mobile navigation", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    hasTouch: true,
    baseURL,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await page.goto("/");
  for (const [, path] of routes.slice(1)) {
    await page.locator("#menu").tap();
    await page.locator('#nav a[href="' + path + '"]').tap();
    await expect(page).toHaveURL(new URL(path, baseURL!).href);
    await expect(page.locator("#nav")).not.toBeVisible();
  }
  await page.goto("/projects/mission-x-citycar", { waitUntil: "networkidle" });
  const stage = page.locator("#stage");
  await stage.tap({ position: { x: 30, y: 20 } });
  await expect(stage).toHaveAttribute("aria-label", /Wall|Open/);
  await page.getByRole("button", { name: "Block route" }).tap();
  await expect(page.locator("#reading")).toContainText("18 steps");
  await page.goto("/projects/vision-guided-diff-physics", {
    waitUntil: "networkidle",
  });
  await stage.tap({ position: { x: 255, y: 24 } });
  await expect(page.locator("#reading")).toContainText("Beyond reach");
  await page.close();
});

test("3D is opt-in and projected controls survive context loss", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Chromium GL run");
  await page.goto("/projects/event-based-star-tracking", {
    waitUntil: "networkidle",
  });
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Inspect in 3D" }).click();
  await expect(page.locator(".depthCanvas canvas[data-ready]")).toBeVisible();
  const drew = await page
    .locator("canvas")
    .evaluate((canvas: HTMLCanvasElement) => {
      const gl = canvas.getContext("webgl2");
      const active = gl && gl.drawingBufferWidth > 0;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      return active;
    });
  expect(drew).toBe(true);
  await expect(page.locator(".viewer > [role=status]")).toBeVisible();
  await page.locator("#fov").press("End");
  await expect(page.locator("#reading")).toHaveText("72 visible stars");
});
test("Alternate theme, dialog accessibility, mobile and zoom reflow", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Chromium accessibility run");
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator(".theme").click();
  await page.setViewportSize({ width: 320, height: 568 });
  await page.getByRole("button", { name: "Search portfolio" }).click();
  await page.getByRole("searchbox").fill("robotics");
  const scan = async () => {
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect
      .soft(
        result.violations.map((v) => [
          v.id,
          v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
        ]),
      )
      .toEqual([]);
  };
  await scan();
  await page.keyboard.press("Escape");
  await expect(page.locator(".icon.finder")).toBeFocused();
  for (const url of [
    "/",
    "/projects",
    "/about",
    "/projects/automated-goalie",
  ]) {
    await page.goto(url);
    await scan();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => (document.body.style.zoom = "2"));
    expect
      .soft(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        url,
      )
      .toBeLessThanOrEqual(1);
    await page.setViewportSize({ width: 320, height: 568 });
  }
});
