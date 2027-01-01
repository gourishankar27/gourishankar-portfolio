import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { getAllProjects } from "../src/approved/related";
const pilot = "/projects/vision-guided-diff-physics";
const expected = ["mission-x-citycar", "vision-guided-diff-physics"];
test("ROS links agree across the gallery, constellation and search. Hardware remains shareable.", async ({
  page,
}) => {
  for (const value of ["ROS2", "ROS 2", "ROS-2"]) {
    await page.goto("/projects?q=" + encodeURIComponent(value), {
      waitUntil: "networkidle",
    });
    await expect(page.locator(".selection")).toContainText("2 projects");
    for (const id of expected)
      await expect(
        page.locator('.cards a[href="/projects/' + id + '"]'),
      ).toHaveCount(1);
    await page.goto("/education-skills#connections", {
      waitUntil: "networkidle",
    });
    await page.getByLabel("Find a skill").fill(value);
    for (const id of expected)
      await expect(
        page.locator('.starResult a[href="/projects/' + id + '#demo"]'),
      ).toHaveCount(1);
    await page.keyboard.press("Control+k");
    await page.getByRole("searchbox", { name: "Question" }).fill(value);
    for (const id of expected)
      await expect(
        page.locator('#answers a[href^="/projects/' + id + '"]'),
      ).toHaveCount(1);
    await page.keyboard.press("Escape");
  }
  await page.goto("/projects?q=OwnerPilot", { waitUntil: "networkidle" });
  await expect(page.locator('.selection[role="status"]')).toContainText(
    /1 project(?!s)/,
  );
  await page.getByText("Clear filters").click();
  await expect(page.locator(".cards a")).toHaveCount(8);
  await page.getByRole("button", { name: "Hardware trials" }).click();
  await expect(page).toHaveURL(/evidence=hardware-trials/);
  await expect(
    page.locator('.cards a[href="/projects/autonomous-drone-navigation"]'),
  ).toHaveCount(1);
  await expect(page.locator(".cards a")).toHaveCount(1);
  await expect(page.locator(".cards a")).toHaveAttribute(
    "href",
    "/projects/autonomous-drone-navigation",
  );
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator(".cards a")).toHaveCount(1);
  await page.goBack();
  await expect(page.locator(".cards a")).toHaveCount(8);
  await page.goForward();
  await expect(page.locator(".cards a")).toHaveCount(1);
});
test("Sources, result anchors, action groups and all nine social previews", async ({
  page,
  request,
}) => {
  for (const project of getAllProjects()) {
    await page.goto("/projects/" + project.id);
    const ada = project.id === "adaptive-digital-assistant";
    const summary = page.locator(
      ada ? '[aria-labelledby="ada-evidence"]' : ".scope",
    );
    await expect(summary).toBeVisible();
    if (ada) {
      await expect(summary).toContainText("Server tour checks");
      await expect(
        summary.getByRole("link", { name: /API contract/ }),
      ).toBeVisible();
    }
    const check = await page.evaluate(() => {
      const groups = [
        ...document.querySelectorAll(
          '.detail>.links,.proofLinks,.scope,.brief,[aria-labelledby="ada-evidence"]',
        ),
      ];
      return groups.every((g) => {
        const hrefs = Array.from(g.querySelectorAll("a"), (a) => a.href);
        return (
          new Set(hrefs).size === hrefs.length &&
          hrefs.every((t) => {
            const u = new URL(t);
            return (
              !u.hash ||
              u.pathname !== location.pathname ||
              !!document.getElementById(u.hash.slice(1))
            );
          })
        );
      });
    });
    expect(check, project.id).toBe(true);
    const image = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    const response = await request.get(new URL(image!).pathname);
    expect(response.headers()["content-type"]).toContain("image/jpeg");
    expect((await response.body()).length).toBeLessThan(150000);
    const paths = await page
      .locator('main a[href$=".pdf"]')
      .evaluateAll((ls) => ls.map((a) => a.getAttribute("href")!));
    for (const path of paths) {
      const r = await request.get(path);
      expect((await r.body()).subarray(0, 5).toString()).toBe("%PDF-");
    }
    if (project.id === "event-based-star-tracking") {
      for (const sel of [
        'meta[name="description"]',
        'meta[property="og:description"]',
        'meta[name="twitter:description"]',
      ])
        await expect(page.locator(sel)).toHaveAttribute(
          "content",
          project.summary,
        );
      const structured = JSON.parse(
        (await page
          .locator('main script[type="application/ld+json"]')
          .first()
          .textContent())!,
      );
      expect(structured.description).toBe(project.summary);
      expect(structured.description).toContain("reference orientation");
    }
  }
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(".highlights .cardResult")).toHaveCount(3);
  expect(
    (await request.get("/share/home.jpg")).headers()["content-type"],
  ).toContain("image/jpeg");
  await page.locator('.intro a[href="/about#resume"]').click();
  for (const id of ["ai", "robotics"])
    await expect(page.locator("#r-" + id + " a[download]")).toBeVisible();
  await page.goto("/publications", { waitUntil: "networkidle" });
  await page.getByText("Cite this paper").click();
  await expect(
    page.getByRole("button", { name: "Copy citation" }),
  ).toBeVisible();
  await expect(page.locator("main pre")).toContainText(
    "10.1109/PuneCon52575.2021.9686521",
  );
  const article = await page
    .locator('main script[type="application/ld+json"]')
    .first()
    .textContent();
  expect(JSON.parse(article!).author).toHaveLength(5);
});
test("Contact study by keyboard, no WebGL, reduced motion and reading widths", async ({
  page,
  browserName,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "WebGL2RenderingContext", {
      value: undefined,
      configurable: true,
    });
  });
  await page.goto(pilot + "#contact-story", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Follows the tool" }).press("Enter");
  await page.getByRole("button", { name: "Reveal result" }).press("Enter");
  const story = page.locator("#contact-story");
  await expect(story).toContainText("0.582 mm");
  await story.getByRole("button", { name: /Inspect slip/ }).press("ArrowRight");
  await expect(story.locator("img")).toHaveAttribute("src", /gazebo-contact/);
  await story.getByRole("button", { name: /Change fixture/ }).press("End");
  await expect(story.locator("img")).toHaveAttribute(
    "src",
    /phase6a1-lateral-confirmation/,
  );
  await expect(story).toContainText("18.448");
  for (const theme of ["dark", "light"]) {
    await page.evaluate(
      (t) => document.documentElement.setAttribute("data-theme", t),
      theme,
    );
    for (const width of [360, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
    }
    if (browserName === "chromium") {
      const a = await new AxeBuilder({ page })
        .include("#contact-story")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(a.violations.map((v) => v.id)).toEqual([]);
    }
    await page.evaluate(() => (document.body.style.zoom = "2"));
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
    await page.evaluate(() => (document.body.style.zoom = "1"));
  }
  await story.getByRole("button", { name: "Start over" }).click();
  await expect(page.locator("#demo")).toBeAttached();
  await page.goto("/projects/event-based-star-tracking#demo", {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Inspect in 3D" }).click();
  await expect(page.getByText(/3D unavailable/)).toBeVisible();
  await page.locator("#fov").press("End");
  await expect(page.locator("#reading")).toHaveText("72 visible stars");
});
test("Touch visitor can compare both fixtures and reset", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto(pilot + "#contact-story", { waitUntil: "networkidle" });
    const story = page.locator("#contact-story");
    for (const name of [
      "Barely shifts sideways",
      "Reveal result",
      "Try two posts",
      "See confirmations",
      "Start over",
    ])
      await story.getByRole("button", { name }).tap();
    await expect(
      story.getByRole("button", { name: "Barely shifts sideways" }),
    ).toHaveAttribute("aria-pressed", "false");
  } finally {
    await context.close();
  }
});
