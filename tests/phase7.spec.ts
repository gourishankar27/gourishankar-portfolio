import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const owner = "/projects/ownerpilot-ai-operating-copilot",
  arm = "/projects/vision-guided-diff-physics";
test("Six comparisons, reload, keyboard, history and fallback", async ({
  page,
}) => {
  await page.goto(owner + "?step=compare&size=bad#investigation", {
    waitUntil: "networkidle",
  });
  const root = page.locator("#investigation");
  await expect(root.locator("#s8")).toBeChecked();
  await root.locator("#s8").press("ArrowRight");
  await expect(root.locator("#s12")).toBeChecked();
  await expect(page).toHaveURL(/size=12#investigation/);
  await page.reload({ waitUntil: "networkidle" });
  await expect(root.locator("#reading12")).toBeVisible();
  for (const [id, h, b, a, n, l] of [
    ["all", 52, 56, 51, 60, 324],
    ["1", 12, 12, 12, 12, 12],
    ["2", 12, 12, 12, 12, 24],
    ["4", 12, 12, 12, 12, 48],
    ["8", 7, 11, 7, 12, 96],
    ["12", 9, 9, 8, 12, 144],
  ]) {
    await root.locator("label[for=s" + id + "]").click();
    const panel = root.locator(".rfqPanel:visible");
    await expect(panel.locator(".head strong")).toHaveText([
      l + " / " + l,
      h + " / " + n,
    ]);
    await expect(panel.locator(".bars strong")).toHaveText([
      h + " / " + n,
      b + " / " + n,
      a + " / " + n,
    ]);
    expect((await panel.innerText()).includes("57-request")).toBe(id === "all");
  }
  await page.goBack();
  await expect(root.locator("#s8")).toBeChecked();
  await page.goForward();
  await expect(root.locator("#s12")).toBeChecked();
  await expect(page.locator("#demo")).toHaveCount(1);
  await page.goto(arm + "?step=plot#contact-story", {
    waitUntil: "networkidle",
  });
  const story = page.locator("#contact-story");
  await expect(story.locator("img")).toHaveAttribute(
    "src",
    /lateral-confirmation/,
  );
  await story.getByRole("button", { name: /Inspect slip/ }).click();
  await page.reload({ waitUntil: "networkidle" });
  await expect(story).toContainText("0.582 mm");
  await page.goBack();
  await expect(story.locator("img")).toBeVisible();
  await page.goto(arm + "?step=unknown#contact-story", {
    waitUntil: "networkidle",
  });
  await expect(
    story.getByRole("button", { name: "Reveal result" }),
  ).toBeVisible();
});
test("Essential evidence, handouts and the recorded comparison work without scripts", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
  });
  try {
    const p = await context.newPage();
    for (const id of ["ai", "robotics"]) {
      await p.goto("/work/" + id);
      await expect(p.locator(".candidateProfile li")).toHaveCount(3);
      await expect(
        p.locator(".candidateProfile [download]").first(),
      ).toHaveAttribute("href", /\.pdf$/);
      await expect(p.locator("link[rel=canonical]")).toHaveAttribute(
        "href",
        "https://www.gshankar.me/work/" + id,
      );
      await expect(p.locator(".candidateProfile li").first()).toContainText(
        id === "ai" ? "52/60" : "8/10",
      );
    }
    await p.goto(owner + "#investigation");
    await p.locator("#investigation summary").click();
    await expect(p.locator("#investigation tbody tr")).toHaveCount(6);
    await expect(p.locator("#investigation table")).toContainText("324/324");
    await p.locator("label[for=sall]").click();
    await expect(p.locator("#readingall")).toBeVisible();
  } finally {
    await context.close();
  }
});
test("New reading surfaces fit phones and pass scoped WCAG scans in both themes", async ({
  page,
}) => {
  test.setTimeout(180000);
  for (const [url, scope] of [
    ["/work/robotics", ".candidateProfile"],
    ["/work/ai", ".candidateProfile"],
    [owner + "#investigation", "#investigation"],
  ]) {
    await page.goto(url, { waitUntil: "networkidle" });
    for (const theme of ["dark", "light"]) {
      await page.evaluate(
        (t) => document.documentElement.setAttribute("data-theme", t),
        theme,
      );
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [768, 1024],
        [1024, 768],
        [1440, 900],
        [1920, 1080],
      ]) {
        await page.setViewportSize({ width, height });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          url + " " + width,
        ).toBeLessThanOrEqual(1);
        if (width === 390 || width === 1440) {
          const r = await new AxeBuilder({ page })
            .include(scope)
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze();
          expect(
            r.violations.map((v) => [v.id, v.nodes[0].target]),
            url + " " + width + " " + theme,
          ).toEqual([]);
        }
      }
    }
  }
});
