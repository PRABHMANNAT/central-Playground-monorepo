import { test, expect } from "@playwright/test";

test("the hero example plays and loops without any user input", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/");
  const example = page.locator("[data-stage]");
  await expect(page.getByRole("button", { name: "Pause example animation" })).toBeVisible();
  await expect(example).toHaveAttribute("data-stage", "0");
  await page.clock.runFor(5500);
  await expect(example).toHaveAttribute("data-stage", "1");
  await page.clock.runFor(6500);
  await expect(example).toHaveAttribute("data-stage", "2");
  await page.clock.runFor(6500);
  await expect(example).toHaveAttribute("data-stage", "3");
  await page.clock.runFor(6500);
  await expect(example).toHaveAttribute("data-stage", "0");

  await page.getByRole("button", { name: "Pause example animation" }).click();
  await page.clock.runFor(7000);
  await expect(example).toHaveAttribute("data-stage", "0");
  await page.getByRole("button", { name: "Play example animation" }).click();
  await page.clock.runFor(5500);
  await expect(example).toHaveAttribute("data-stage", "1");
});

test("the hero remains still when reduced motion is requested", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("/");
  await page.clock.runFor(26000);
  await expect(page.locator("[data-stage]")).toHaveAttribute("data-stage", "0");
  await expect(page.getByRole("button", { name: "Pause example animation" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "A little curiosity. A better next move." })).toBeVisible();
});
