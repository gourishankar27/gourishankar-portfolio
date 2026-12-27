// Read-only visual sweep. Only point this at the disposable review fixture.
import { chromium, firefox, webkit, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { dataDir, write } from "./paths";
const scenes: Record<string, string> = {
  overview: "overview",
  homepage: "home",
  design: "theme",
  projects: "project",
  wizard: "project/new",
  demonstration: "demo/mission-x-citycar",
  challenge: "challenge/mission-x-citycar",
  evidence: "measurement/flange-error",
  dataset: "dataset/tracking-example",
  article: "article/replanning-lab",
  media: "media",
  resume: "resume/ai",
  skills: "node/star-1",
  writing: "write",
  knowledge: "knowledge",
  seo: "seo/home",
  publication: "release",
  backup: "backup",
  health: "system",
  quality: "health",
  evidenceSources: "evidence/vision-guided-diff-physics",
  preset: "preset/road-closure",
  career: "experience",
  profile: "profile",
  navigation: "navigation",
};
const root = process.env.STUDIO_QA!;
const base = "http://localhost:" + process.env.STUDIO_PORT,
  preview = "http://localhost:" + process.env.PREVIEW_PORT;
const assets = join(root, "screens");
const issues: string[] = [],
  results: unknown[] = [];
async function inspect(p: Page, n: string, axe = false) {
  await p.waitForTimeout(420);
  if (
    await p.evaluate(
      () => document.documentElement.scrollWidth > innerWidth + 2,
    )
  )
    issues.push("Overflow " + n);
  if (axe) {
    const r = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const rows = r.violations.map((x) => [
      x.id,
      x.nodes.length,
      x.nodes[0].target,
      x.nodes[0].failureSummary,
    ]);
    results.push([n, r.passes.length, rows]);
    if (rows.length) issues.push(n + " " + JSON.stringify(rows).slice(0, 420));
  }
  await p.screenshot({ path: join(assets, n + ".png") });
  console.log(n);
}
async function sweep() {
  assert(
    root &&
      dataDir === join(root, "review-source") &&
      process.env.STUDIO_PORT === "3310",
    "Use the isolated QA environment",
  );
  mkdirSync(assets, { recursive: true });
  const auth = readFileSync(join(dataDir, "owner.key"), "utf8");
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        reducedMotion: "reduce",
      });
      const p = await context.newPage();
      p.setDefaultTimeout(10000);
      p.on("pageerror", (err) =>
        issues.push(
          engine.name() + " " + p.url() + " " + err.message.slice(0, 170),
        ),
      );
      assert.equal(
        (await p.request.get(preview + "/api/preview")).status(),
        403,
      );
      await p.goto(base);
      await p.locator("[name=key]").fill(auth);
      await p.getByText("Unlock Studio").click();
      await p.getByText("Continue editing").waitFor();
      await p.keyboard.press("Control+k");
      assert(
        await p
          .getByLabel("Search Studio")
          .evaluate((x) => x === document.activeElement),
      );
      await p.keyboard.press("Escape");
      await p.getByLabel("Search Studio").blur();
      await p.mouse.move(1, 1);
      if (engine === chromium) {
        for (const [name, hash] of Object.entries(scenes)) {
          await p.goto(base + "/#" + hash);
          await p.waitForTimeout(200);
          if (name === "dataset") {
            await p.getByText("Inspect saved data").click();
            await p.locator("figure").first().waitFor();
          }
          if (name === "knowledge") {
            await p
              .getByLabel("Visitor question")
              .fill("What did the Panda reach?");
            await p.getByText("Rebuild & test").click();
            await p
              .getByText(/0\.817 mm/)
              .first()
              .waitFor();
          }
          if (name === "challenge") {
            await p.getByText("Test challenge").click();
            await p.getByText(/Solution verified/).waitFor();
          }
          if (name === "writing") {
            await p
              .getByLabel("Original", { exact: true })
              .fill("I build robots and test my controller in simulation.");
            await p
              .getByLabel("Suggestion · editable")
              .fill("I test robot controllers in simulation.");
          }
          if (name === "article")
            await p
              .frameLocator('iframe[src*="replanning-lab"]')
              .locator(".katex")
              .first()
              .waitFor();
          if (name === "health")
            await p.getByText("Transfer planning").waitFor();
          if (name === "publication")
            await p.getByText(/changes from the public baseline/).waitFor();
          await inspect(p, name, true);
        }
        await p.goto(preview + "/projects/course-grid");
        await p
          .getByRole("heading", { name: "Grid navigation lab" })
          .first()
          .waitFor();
        await inspect(p, "preview");
      }
      for (const [width, height] of [
        [1440, 900],
        [1280, 720],
        [768, 1024],
        [390, 844],
        [320, 568],
      ]) {
        await p.setViewportSize({ width, height });
        await p.goto(base + "/#overview");
        await p.getByText("Continue editing").waitFor();
        await inspect(p, engine.name() + "-" + width);
        if (width < 900) {
          await p.getByLabel("Toggle sidebar").click();
          await p.getByRole("link", { name: "Homepage", exact: true }).click();
        } else await p.goto(base + "/#home");
        await p.frameLocator("iframe").locator(".intro").waitFor();
        if (width === 390) await p.getByLabel("Viewport").selectOption("390");
        await inspect(p, engine.name() + "-home-" + width);
      }
      await p.setViewportSize({ width: 1440, height: 900 });
      await p.goto(base + "/#measurement/flange-error");
      await p.getByLabel("Version", { exact: true }).selectOption("compare");
      for (const loc of [
        p.frameLocator("iframe").first(),
        p.frameLocator("iframe").last(),
      ])
        await loc
          .getByText(/0.817 mm/)
          .first()
          .waitFor();
      await p.goto(base + "/#article/replanning-lab");
      await p
        .getByRole("heading", { name: "When a street closes" })
        .first()
        .waitFor();
      await p.locator('iframe[src*="replanning-lab"]').waitFor();
      await p.frameLocator("iframe").locator(".katex").first().waitFor();
      await p.getByLabel("Lock Studio").click();
      await p.locator("[name=key]").waitFor();
      assert.equal(
        (await p.request.get(preview + "/api/preview")).status(),
        403,
      );
      console.log(
        engine.name(),
        "auth, preview, search shortcut, navigation and sign-out passed",
      );
    } finally {
      await browser.close();
    }
  }
}
sweep()
  .catch((e) => {
    issues.push(e.message);
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => {
    write(join(root, "visual-results.json"), { scenes, issues, results });
    console.log("Issues", issues);
    if (issues.length) process.exitCode = 1;
  });
