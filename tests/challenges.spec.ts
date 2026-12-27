import { test, expect } from "@playwright/test";
import { challenges } from "../src/labs/challenges";
test("Complete all eight experiments and replay supported inputs in fresh tabs", async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 120));
  });
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const key = (name: string, k: string) => page.locator("#" + name).press(k);
  for (const { model, project } of Object.values(challenges)) {
    await page.goto("/projects/" + project + "#demo", { waitUntil: "load" });
    await click("Challenge");
    await expect(page.locator(".verdict")).toContainText("In progress");
    switch (model) {
      case "city":
        await click("Block route");
        break;
      case "sphere":
        await key("yaw", "Home");
        await key("fov", "End");
        break;
      case "rfq":
        await click("C");
        await click("Approve draft");
        break;
      case "arm":
        await click("Set joints");
        await key("shoulder", "End");
        await expect(page.locator("#reading")).toContainText("misses");
        await click("Flip elbow");
        break;
      case "memory":
        await click("C++");
        await click("Ask ADA");
        await expect(page.locator("#reading")).toContainText("Python");
        await click("Approve");
        await click("Ask ADA");
        break;
      case "drone":
        await key("k", "End");
        await click("Run landing");
        break;
      case "goalie":
        await key("noise", "Home");
        await click("Launch ball");
        break;
      case "forecast":
        await key("gate", "Home");
        break;
    }
    await expect(page.locator(".verdict"), model).toContainText(
      "Objective met",
    );
    await click("Copy experiment link ↗");
    const url = await page
      .getByLabel("Experiment link", { exact: true })
      .inputValue();
    const fresh = await context.newPage();
    await fresh.goto(url);
    await expect(fresh.locator(".verdict")).toBeVisible();
    if (model === "memory")
      await expect(fresh.locator("#reading")).toContainText("Python");
    else
      await expect(fresh.locator(".compare dd").last()).toHaveText(
        (await page.locator(".compare dd").last().textContent())!,
      );
    if (model === "rfq")
      await expect(fresh.locator("#reading")).toHaveText("Ready for review");
    await fresh.close();
    await click("Retry");
    await expect(page.locator(".verdict")).toContainText("In progress");
    await click("Reset");
    await expect(page.locator(".verdict")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
