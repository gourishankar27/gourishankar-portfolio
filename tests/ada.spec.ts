import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const url = "/projects/adaptive-digital-assistant";
test("ADA recording loads on request, seeks to a chapter, then stops", async ({
  page,
}) => {
  const movie: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes(".mp4")) movie.push(r.url());
  });
  await page.goto(url, { waitUntil: "networkidle" });
  expect(movie).toEqual([]);
  const button = page.getByRole("button", { name: /Watch ADA/ });
  await button.press("Enter");
  const dialog = page.getByRole("dialog", { name: "ADA on Android" });
  await expect(dialog).toBeVisible();
  const v = dialog.locator("video");
  await expect
    .poll(() => v.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0);
  expect(
    movie.every((u) => u.startsWith(new URL(page.url()).origin + "/")),
  ).toBeTruthy();
  await dialog.getByRole("button", { name: /Inspect memory/ }).click();
  await expect
    .poll(() => v.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(17);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect
    .poll(() =>
      page.locator("video").evaluate((v: HTMLVideoElement) => v.paused),
    )
    .toBe(true);
  await expect(button).toBeFocused();
});

test("ADA gallery covers five Android groups and Windows, with search, zoom and keyboard navigation", async ({
  page,
}) => {
  await page.goto(url + "#ada-screens", { waitUntil: "networkidle" });
  const lib = page.locator("#ada-screens");
  const choose = (name: string) =>
    lib.getByRole("button", { name, exact: true }).click();
  const list = lib
    .getByRole("group", { name: "Available screens" })
    .getByRole("button");
  const assets = new Set<string>();
  for (const [group, count] of Object.entries({
    Android: 4,
    Daily: 6,
    Voice: 6,
    Knowledge: 6,
    Work: 7,
    Life: 5,
    Windows: 5,
  })) {
    await choose(group);
    await expect(list).toHaveCount(count);
    for (let i = 0; i < count; i++) {
      await list.nth(i).click();
      const img = lib.locator("button img");
      await expect(list.nth(i)).toHaveAttribute("aria-pressed", "true");
      // Firefox can keep the previous currentSrc until a replacement is ready.
      await expect
        .poll(() =>
          img.evaluate(
            (n: HTMLImageElement) =>
              n.currentSrc === n.src && n.complete && n.naturalWidth > 0,
          ),
        )
        .toBe(true);
      assets.add(
        await img.evaluate(async (n: HTMLImageElement) => {
          await n.decode();
          return n.currentSrc;
        }),
      );
    }
  }
  expect(assets.size).toBe(38); // Voice and Hello Ada share one native panel.
  await choose("Enlarge Today");
  const zoom = page.getByRole("dialog");
  await expect(zoom).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(zoom).toHaveAccessibleName("Desktop screenshot");
  await page.keyboard.press("Escape");
  const find = lib.getByRole("searchbox");
  await find.fill("quiz");
  await expect(list).toHaveCount(1);
  await expect(
    lib.getByRole("heading", { name: "Study & quizzes" }),
  ).toBeVisible();
  await find.fill("not-a-feature");
  await expect(lib.getByRole("status")).toContainText("No screen");
  await choose("Clear search");
  await expect(list).toHaveCount(4);
});

test("ADA source replay, privacy, voice, study and fault recovery stay in the page", async ({
  page,
}) => {
  const warnings: string[] = [];
  page.on("pageerror", (e) => warnings.push(e.message));
  await page.goto(url + "#demo", { waitUntil: "networkidle" });
  const lab = page.locator("#demo");
  const act = (name: string) =>
    lab.getByRole("button", { name, exact: true }).click();
  const toggle = (name: string) => lab.getByRole("switch", { name }).click();
  const stage = lab.locator("#stage");
  await act("Inspect D1");
  await expect(stage.locator("blockquote")).toContainText("Friday at noon");
  await act("Raised bed");
  await expect(stage).toContainText("30 cm");
  await toggle("Include garden.md");
  await expect(stage).toContainText("1 citation");
  await expect(stage).not.toContainText("30 cm");
  await toggle("Use my memories");
  await expect(stage).toContainText("0 citations");
  await expect(
    lab.getByRole("switch", { name: "Include garden.md" }),
  ).toBeDisabled();
  await act("Memory");
  await act("Approve");
  await act("Private");
  await act("Ask ADA");
  await expect(stage).toContainText("Python");
  await expect(lab.getByRole("button", { name: "Approve" })).toHaveCount(0);
  await act("Incognito");
  await act("Ask ADA");
  await expect(stage).not.toContainText("Python");
  await act("Normal");
  await act("Ask ADA");
  await expect(stage).toContainText("Python");
  await act("Voice");
  const slider = lab.getByRole("slider");
  await slider.press("End");
  await expect(stage).toContainText("Ready to review");
  await expect(stage).toContainText("0 messages sent");
  await act("Continuous");
  await slider.press("End");
  await expect(stage).toContainText("Listening");
  await act("Add phrase");
  await act("Stop");
  const privateExample = "EXAMPLE_FOR_THIS_TAB_ONLY";
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url() + " " + r.postData()));
  await lab.getByRole("textbox").fill(privateExample);
  await act("Send example");
  await expect(stage).toContainText(privateExample);
  await act("Study");
  await act("4");
  await act("Reveal source");
  await expect(stage).toContainText("A square has 4 sides.");
  await act("Replace document");
  await expect(stage).toContainText("0 active cards");
  await act("Recovery");
  await act("Simulate timeout →");
  await expect(stage).toContainText("502");
  await act("Retry same request →");
  await act("Replay response →");
  await expect(stage).toContainText("Attempts · 2");
  await expect(stage).toContainText("Saved replies · 1");
  await act("Reset");
  await expect(stage).toContainText("Seedlings".toLowerCase());
  expect(requests.join("")).not.toContain(privateExample);
  expect(
    await page.evaluate(() =>
      JSON.stringify([localStorage, sessionStorage, location.href]),
    ),
  ).not.toContain(privateExample);
  await page.reload();
  await expect(lab).not.toContainText(privateExample);
  expect(warnings).toEqual([]);
});

test("ADA mobile layout and accessible controls", async ({
  page,
  browserName,
}) => {
  await page.goto(url, { waitUntil: "networkidle" });
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    for (const scene of [
      "Garden chat",
      "Memory",
      "Voice",
      "Study",
      "Recovery",
    ]) {
      await page
        .locator("#demo")
        .getByRole("button", { name: scene, exact: true })
        .click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
      if (browserName === "chromium" && width === 390) {
        const report = await new AxeBuilder({ page })
          .include("#demo")
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        expect
          .soft(
            report.violations.map((x) => [x.id, x.nodes.map((n) => n.target)]),
          )
          .toEqual([]);
      }
    }
  }
});
