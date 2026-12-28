import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { PDFDocument } from "pdf-lib";
import { getResume } from "../src/approved/resumes";
const drive = "/projects/mission-x-citycar";
test("Named Mecanum commands preserve input, history, keyboard and fallback", async ({
  page: p,
}) => {
  await p.goto(drive + "?mode=bogus&example=bad#kinematics", {
    waitUntil: "networkidle",
  });
  const scope = p.locator(".drive"),
    wheels = scope.locator(".omega");
  await expect(wheels).toHaveText(["−6.0", "+6.0", "+6.0", "−6.0"]);
  await scope.getByText("Route follower", { exact: true }).click();
  await expect(wheels).toHaveText(Array(4).fill("0.0"));
  await scope.getByRole("button", { name: "Diagonal" }).click();
  await expect(wheels).toHaveText(Array(4).fill("+6.0"));
  await expect(p).toHaveURL(/example=diagonal&mode=follower#kinematics/);
  await p.reload({ waitUntil: "networkidle" });
  await expect(
    scope.getByRole("radio", { name: "Route follower" }),
  ).toBeChecked();
  await scope.getByRole("radio", { name: "Route follower" }).press("ArrowLeft");
  await expect(wheels).toHaveText(["0.0", "+12.0", "+12.0", "0.0"]);
  await p.goBack();
  await expect(wheels).toHaveText(Array(4).fill("+6.0"));
  await p.goForward();
  await expect(wheels).toHaveText(["0.0", "+12.0", "+12.0", "0.0"]);
  await scope.getByRole("button", { name: "Spin" }).click();
  await expect(wheels).toHaveText(["−4.0", "+4.0", "−4.0", "+4.0"]);
  await scope.getByRole("slider").first().press("ArrowRight");
  await expect(scope.getByRole("slider").first()).toHaveValue("0.05");
  await expect(p).toHaveURL(/citycar#kinematics$/);
  await scope.getByRole("button", { name: /Reset/ }).click();
  await expect(wheels).toHaveText(["−6.0", "+6.0", "+6.0", "−6.0"]);
  await expect(p.locator("#demo")).toBeAttached();
});
test("Home, quick search and targeted résumé searches point to the right work", async ({
  page: p,
  browserName,
}) => {
  for (const r of ["robotics", "ai"]) {
    await p.goto("/", { waitUntil: "networkidle" });
    const path = "/work/" + r,
      pdf = getResume(r).pdfPath;
    await expect(
      p.locator('main a[download][href="' + pdf + '"]'),
    ).toBeVisible();
    await p.locator('main a[href="' + path + '"]').click();
    await expect(p.locator(".candidateProfile li")).toHaveCount(3);
    await p.emulateMedia({ media: "print" });
    await expect(p.locator(".candidateProfile .printOnly")).toBeVisible();
    if (browserName === "chromium")
      for (const format of ["Letter", "A4"] as const) {
        const doc = await PDFDocument.load(
          await p.pdf({
            format,
            margin: {
              top: "12mm",
              bottom: "12mm",
              left: "12mm",
              right: "12mm",
            },
          }),
        );
        expect(doc.getPageCount()).toBe(1);
      }
    await p.emulateMedia({ media: "screen" });
    await p.keyboard.press("Control+k");
    await expect(p.locator('dialog a[href="' + path + '"]')).toBeVisible();
    await p.getByLabel("Question", { exact: true }).fill(r + " resume");
    await expect(p.locator('dialog a[href="' + pdf + '"]')).toBeVisible();
    await expect(p.locator('dialog a[href="' + path + '"]')).toBeVisible();
    await p.keyboard.press("Escape");
  }
});
test("Signed-out static examples, checked totals and no unauthorized download", async ({
  browser,
  baseURL,
}) => {
  const p = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await p.goto(drive + "#kinematics");
    await expect(
      p.getByRole("button", { name: "Block route", includeHidden: true }),
    ).toBeDisabled();
    await expect(p.locator(".drive input[type=range]").first()).toBeDisabled();
    await expect(p.locator(".drive table")).toContainText("−6, +6, +6, −6");
    await expect(p.locator(".drive tbody tr")).toHaveCount(4);
    await p.goto("/projects/ownerpilot-ai-operating-copilot#investigation");
    await p.locator("#investigation summary").click();
    await expect(p.locator("#investigation details")).toContainText("52 of 60");
    await expect(p.locator("#investigation details")).toContainText(
      "CSV withheld",
    );
    await expect(p.locator("#investigation [download]")).toHaveCount(0);
  } finally {
    await p.close();
  }
});
test("Wheel commands reflow at six widths and pass WCAG scans", async ({
  page: p,
}) => {
  await p.goto(drive + "#kinematics", { waitUntil: "networkidle" });
  for (const theme of ["dark", "light"]) {
    await p.evaluate(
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
      await p.setViewportSize({ width, height });
      expect(
        await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(1);
      if (width === 390 || width === 1440) {
        const r = await new AxeBuilder({ page: p })
          .include(".drive")
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(
          r.violations.map((v) => [
            v.id,
            v.nodes[0].target,
            v.nodes[0].failureSummary,
          ]),
        ).toEqual([]);
      }
    }
  }
});
