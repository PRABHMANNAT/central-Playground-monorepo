import { expect, test } from "@playwright/test";

test("homepage leads to the demo without the embedded showcase", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByLabel("Interactive example product study")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Explore the demo" }).first()).toHaveAttribute("href", "/product#walkthrough");
  await expect(page.locator("main > section:last-child")).toHaveAccessibleName("Find out what’s worth building.");
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  await expect(navigation.locator(":scope > a")).toHaveText(["Software Solutions", "Startup Graveyard", "About"]);
  await expect(navigation.getByRole("link", { name: "Product", exact: true })).toHaveCount(0);
});

test("the homepage uses a static headline and places the comparison before the FAQ", async ({ page }) => {
  await page.goto("/");
  const headline = page.getByRole("heading", { level: 1, name: "Test your idea with real people." });
  await expect(headline).toBeVisible();
  await expect(page.getByRole("button", { name: /rotating headlines/ })).toHaveCount(0);
  await expect(page.locator('section[aria-labelledby="comparison-title"] + section[aria-labelledby="faq-title"]')).toBeVisible();
});
