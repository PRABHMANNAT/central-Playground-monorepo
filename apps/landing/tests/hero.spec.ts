import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const previewName = "Interactive example product study";

test("the hero example plays and loops without any user input", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/");
  const example = page.getByLabel(previewName, { exact: true });
  await expect(example).toHaveAttribute("data-stage", "0");
  await page.clock.runFor(5500);
  await expect(example).toHaveAttribute("data-stage", "1");
  await page.clock.runFor(6500);
  await expect(example).toHaveAttribute("data-stage", "2");
  await page.clock.runFor(6500);
  await expect(example).toHaveAttribute("data-stage", "3");
  await page.clock.runFor(6500);
  await expect(example).toHaveAttribute("data-stage", "0");

  await page.getByRole("button", { name: "Pause example animation" }).focus();
  await page.keyboard.press("Enter");
  await page.clock.runFor(7000);
  await expect(example).toHaveAttribute("data-stage", "0");
  await page.keyboard.press("Enter");
  await page.clock.runFor(5500);
  await expect(example).toHaveAttribute("data-stage", "1");
});

test("the hero remains still when reduced motion is requested", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("/");
  await page.clock.runFor(26000);
  await expect(page.getByLabel(previewName, { exact: true })).toHaveAttribute("data-stage", "0");
  await expect(page.getByRole("button", { name: "Pause example animation" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Test your product with people and AI." })).toBeVisible();
});

test("visitors can try the signup fix without autoplay taking the view away", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/");
  const preview = page.getByLabel(previewName, { exact: true });
  await preview.getByRole("button", { name: "Product test", exact: true }).click();
  await expect(preview).toHaveAttribute("data-stage", "1");
  const field = preview.getByRole("textbox", { name: "Email address" });
  await field.fill("person@example.org");
  await preview.getByRole("button", { name: "Show the fix" }).click();
  await expect(preview.getByText("Email address", { exact: true })).toBeVisible();
  await expect(field).toHaveValue("person@example.org");
  await expect(preview.getByText("The label stays visible.", { exact: true })).toBeVisible();
  await page.clock.runFor(20000);
  await expect(preview).toHaveAttribute("data-stage", "1");
  await expect(preview.getByRole("link", { name: "Inspect the finding" })).toHaveAttribute("href", "/demo?finding=signup-label#study-console");
  await preview.getByRole("button", { name: "Play example animation" }).click();
  await page.clock.runFor(6500);
  await expect(preview).toHaveAttribute("data-stage", "2");
});

test("participant filtering and the decision checklist work and retain their state between views", async ({ page }) => {
  await page.goto("/");
  const preview = page.getByLabel(previewName, { exact: true });
  await preview.getByRole("button", { name: "Find your people", exact: true }).click();
  const filter = preview.getByRole("textbox", { name: "Filter example participants" });
  await filter.fill("Jamie");
  await expect(preview.getByText("Jamie Morgan", { exact: true })).toBeVisible();
  await expect(preview.getByText("Alex Rivera", { exact: true })).toHaveCount(0);
  await filter.fill("no example match");
  await expect(preview.getByText(/No example matches/)).toBeVisible();
  await preview.getByRole("button", { name: "Clear participant filter" }).click();
  await expect(preview.getByText("Alex Rivera", { exact: true })).toBeVisible();
  await preview.getByRole("button", { name: "Next decision", exact: true }).click();
  for (const checkbox of await preview.getByRole("checkbox").all()) await checkbox.check();
  await expect(preview.getByText("3 / 3", { exact: true })).toBeVisible();
  await preview.getByRole("button", { name: "Market research", exact: true }).click();
  await preview.getByRole("button", { name: "Next decision", exact: true }).click();
  await expect(preview.getByRole("checkbox", { checked: true })).toHaveCount(3);
});

for (const width of [320, 390, 768, 1058, 1440]) {
  test("preview views remain readable without layout jumps at " + width, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 1200 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const preview = page.getByLabel(previewName, { exact: true });
    const heights: number[] = [];
    if (width === 390 || width === 1058 || width === 1440) {
      await preview.screenshot({ path: testInfo.outputPath("preview-" + width + ".png"), caret: "initial" });
    }
    for (const view of ["Market research", "Product test", "Find your people", "Next decision"]) {
      await preview.getByRole("button", { name: view, exact: true }).click();
      heights.push((await preview.boundingBox())!.height);
      if (width === 1058 && view === "Product test") {
        await preview.screenshot({ path: testInfo.outputPath("preview-product-test.png"), caret: "initial" });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (width === 390 || width === 1440) {
        const audit = await new AxeBuilder({ page }).include('[aria-label="' + previewName + '"]').withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        expect(audit.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => ({ target: node.target, issue: node.failureSummary })) }))).toEqual([]);
      }
    }
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
    if (width === 390 || width === 1058 || width === 1440) {
      await preview.getByRole("button", { name: "Market research", exact: true }).click();
      await preview.screenshot({ path: testInfo.outputPath("preview-" + width + ".png"), caret: "initial" });
    }
  });
}
