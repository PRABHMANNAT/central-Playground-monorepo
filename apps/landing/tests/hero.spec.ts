import { expect, test } from "@playwright/test";

test("homepage leads to the demo without the embedded showcase", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByLabel("Interactive example product study")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Explore the demo" }).first()).toHaveAttribute("href", "/product#walkthrough");
});
