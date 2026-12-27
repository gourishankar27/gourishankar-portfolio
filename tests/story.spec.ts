import { test, expect } from "@playwright/test";
test("Seven steps keep the manual camera state", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 160));
  });
  await page.goto("/projects/event-based-star-tracking", {
    waitUntil: "networkidle",
  });
  await page.locator("#angular").press("End");
  await expect(page.locator(".trail")).toContainText("7.55");
  for (let i = 1; i <= 7; i++) {
    await page.getByLabel("Chapter " + i + " ", { exact: false }).click();
    await expect(page.locator("#sky-" + i)).toBeInViewport();
  }
  await page.getByRole("link", { name: "Try it yourself" }).click();
  await expect(page.locator("#angular")).toHaveValue("90");
  expect(errors).toEqual([]);
});
