import { expect, test } from "@playwright/test";

test("homepage leads to the demo without the embedded showcase", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByLabel("Interactive example product study")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Explore the demo" }).first()).toHaveAttribute("href", "/product#walkthrough");
  await expect(page.locator("main > section:last-child")).toHaveAccessibleName("Make product decisions with evidence.");
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Product", exact: true })).toHaveCount(0);
});

test("the hero cycles through three headlines and can be paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/");
  const active = page.locator("#home-title [data-active=true]");
  const pause = page.getByRole("button", { name: "Pause rotating headlines" });
  const resume = page.getByRole("button", { name: "Resume rotating headlines" });
  await expect(active).toHaveText("Test your idea with real people.");
  await pause.click();
  await expect(resume).toBeVisible();
  await page.clock.fastForward(6000);
  await expect(active).toHaveText("Test your idea with real people.");
  await resume.click();
  await expect(pause).toBeVisible();
  await page.clock.fastForward(5500);
  await expect(active).toHaveText("Talk to experts in your field.");
  await page.clock.fastForward(5500);
  await expect(active).toHaveText("Decide what to build with AI research.");
});
