import { test, expect } from "@playwright/test";

test("Sherlock autoplay pauses, resumes and stops working offscreen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/");
  const demo = page.locator("[data-sherlock-stage]");
  await demo.scrollIntoViewIfNeeded();
  await expect(demo).toHaveAttribute("data-resting", "false");
  await expect(demo).toHaveAttribute("data-sherlock-stage", "0");
  await page.clock.runFor(3000);
  await expect(demo).toHaveAttribute("data-sherlock-stage", "1");
  await page.getByRole("button", { name: "Pause Sherlock animation" }).focus();
  await page.getByRole("button", { name: "Pause Sherlock animation" }).click();
  await page.clock.runFor(10000);
  await expect(demo).toHaveAttribute("data-sherlock-stage", "1");
  await expect(demo).toHaveAttribute("data-resting", "true");
  await page.getByRole("button", { name: "Play Sherlock animation" }).click();
  await page.clock.runFor(6100);
  await expect(demo).toHaveAttribute("data-sherlock-stage", "2");
  await page.clock.runFor(3500);
  await expect(demo).toHaveAttribute("data-sherlock-stage", "3");
  await page.clock.runFor(5000);
  await expect(demo).toHaveAttribute("data-sherlock-stage", "0");
  await page.locator("h1").scrollIntoViewIfNeeded();
  await expect(demo).toHaveAttribute("data-resting", "true");
  await page.clock.runFor(20000);
  await expect(demo).toHaveAttribute("data-sherlock-stage", "0");
});

test("Sherlock presents completed matches without motion when requested", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("/");
  const demo = page.locator("[data-sherlock-stage]");
  await demo.scrollIntoViewIfNeeded();
  await page.clock.runFor(20000);
  await expect(demo).toHaveAttribute("data-sherlock-stage", "3");
  await expect(demo.locator('[data-matched="true"]')).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Pause Sherlock animation" })).toHaveCount(0);
  await expect(demo.getByText("Example", { exact: true })).toBeVisible();
  await expect(demo.getByText("Illustrative profiles", { exact: true }).locator("..")).toHaveCSS("clip-path", "inset(50%)");
  for (const img of await demo.locator("img").all()) {
    expect(await img.evaluate(element => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
});

for (const width of [320, 768, 1050]) {
  test(`Sherlock hides its footer and reveals keyboard controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 724 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const pause = page.getByRole("button", { name: "Pause Sherlock animation" });
    await expect(pause.locator("..")).toHaveCSS("clip-path", "inset(50%)");
    await pause.focus();
    await pause.scrollIntoViewIfNeeded();
    await expect(pause).toBeInViewport();
    const bounds = await pause.evaluate(button => {
      const control = button.getBoundingClientRect();
      const section = button.closest("section")!.getBoundingClientRect();
      return { controlBottom: control.bottom, sectionBottom: section.bottom, controlRight: control.right, sectionRight: section.right };
    });
    expect(bounds.controlBottom).toBeLessThanOrEqual(bounds.sectionBottom);
    expect(bounds.controlRight).toBeLessThanOrEqual(bounds.sectionRight);
    await pause.click();
    await expect(page.locator("[data-sherlock-stage]")).toHaveAttribute("data-resting", "true");
  });
}
