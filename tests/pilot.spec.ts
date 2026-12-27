import { test, expect } from "@playwright/test";
test("Road closure, replay, undo and shared route history", async ({
  page,
  context,
}) => {
  await page.goto("/projects/mission-x-citycar?other=omit#demo", {
    waitUntil: "networkidle",
  });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Try a road closure →");
  await page.locator("#stage").press("Space");
  await expect(page.locator(".verdict")).toContainText("adds 2 steps");
  await click("Drive");
  await click("Replay");
  await click("Copy experiment link ↗");
  const link = await page
    .getByLabel("Experiment link", { exact: true })
    .inputValue();
  expect(link).not.toContain("other");
  const fresh = await context.newPage();
  await fresh.goto(link);
  await expect(fresh.locator("#reading")).toHaveText("18 steps to goal");
  await fresh.reload();
  await expect(fresh.locator(".verdict")).toContainText("Objective met");
  await fresh.close();
  await click("Undo");
  await expect(page.locator("#reading")).toContainText("16 steps");
  await click("Reset");
  await page.goBack();
  await expect(page.locator("#reading")).toContainText("18 steps");
  await page.goForward();
  await expect(page.locator("#reading")).toContainText("16 steps");
  await page.goto("/projects/mission-x-citycar?exp=bad#demo");
  await expect(page.locator(".sharing")).toContainText("Invalid experiment");
});
