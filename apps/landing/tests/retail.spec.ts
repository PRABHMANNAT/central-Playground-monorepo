import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("products, POS sales and online orders share persistent stock", async ({ page }) => {
  await page.goto("/tech-solutions");
  await page.getByRole("link", { name: "Try the inventory demo" }).click();
  await expect(page).toHaveURL(/\/tech-solutions\/retail$/);
  await page.getByRole("button", { name: "Add product" }).click();
  const editor = page.getByRole("form", { name: "Add product" });
  await editor.getByLabel("Product name").fill("Cotton Pouch");
  await editor.getByLabel("SKU").fill("MUG-01");
  await editor.getByLabel("Price (AUD)").fill("12.50");
  await editor.getByLabel("Stock on hand").fill("3");
  await editor.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("That SKU is already in use.");
  await editor.getByLabel("SKU").fill("COT-01");
  await editor.getByRole("button", { name: "Save product" }).click();

  const row = page.getByRole("row", { name: /Cotton Pouch/ });
  await expect(row.getByRole("cell").first()).toHaveText("3");
  await row.getByRole("button", { name: "Edit Cotton Pouch" }).click();
  const edit = page.getByRole("form", { name: "Edit product" });
  await edit.getByLabel("Stock on hand").fill("5");
  await edit.getByRole("button", { name: "Save product" }).click();
  await expect(row.getByRole("cell").first()).toHaveText("5");

  const form = page.getByRole("form", { name: "Record a sale" });
  await form.getByLabel("Product").selectOption({ label: "Cotton Pouch · 5 in stock" });
  await form.getByLabel("Quantity").fill("2");
  await form.getByRole("button", { name: "Record POS sale" }).click();
  await expect(row.getByRole("cell").first()).toHaveText("3");
  await form.getByLabel("Online store").check();
  await form.getByLabel("Quantity").fill("4");
  await form.getByRole("button", { name: "Record online order" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Only 3 units");
  await form.getByLabel("Quantity").fill("3");
  await form.getByRole("button", { name: "Record online order" }).click();
  await expect(row.getByRole("cell").first()).toHaveText("0");

  await page.reload();
  await page.getByRole("searchbox", { name: "Search products" }).fill("cot-01");
  await expect(page.getByRole("table", { name: "Inventory stock" }).getByRole("row")).toHaveCount(2);
  await expect(row.getByRole("cell").first()).toHaveText("0");
  await expect(page.getByText("2 × Store register")).toBeVisible();
  await expect(page.getByText("3 × Online store")).toBeVisible();
  await expect(page.locator("dd").filter({ hasText: "$62.50" })).toBeVisible();
});

test("two tabs cannot both sell the final units", async ({ page, context }) => {
  const second = await context.newPage();
  await Promise.all([page.goto("/tech-solutions/retail"), second.goto("/tech-solutions/retail")]);
  for (const tab of [page, second]) {
    const form = tab.getByRole("form", { name: "Record a sale" });
    await form.getByLabel("Product").selectOption("notebook");
    await form.getByLabel("Quantity").fill("4");
  }
  await page.getByRole("button", { name: "Record POS sale" }).click();
  await expect(page.getByRole("row", { name: /Field Notebook/ }).getByRole("cell").first()).toHaveText("0");
  await second.getByRole("button", { name: "Record POS sale" }).click();
  await expect(second.getByRole("main").getByRole("alert")).toHaveText("Field Notebook is out of stock.");
  await second.reload();
  await expect(second.getByText("4 × Store register")).toHaveCount(1);
});

test("retail demo fits mobile and remains accessible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tech-solutions/retail");
  await expect(page.getByRole("button", { name: "Add product" })).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
});
