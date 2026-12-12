import { expect, test } from "@playwright/test";
import { archiveCases } from "../lib/archive-cases";

test("the graveyard introduces research and leads to the decision workflow", async ({ page }) => {
  await page.goto("/startup-graveyard");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Startup Graveyard");
  await expect(main.getByRole("link", { name: "Test your idea", exact: true }).first()).toHaveAttribute("href", "/join");
  await main.getByRole("link", { name: "See how it works", exact: false }).click();
  await expect(page).toHaveURL(/#how-it-works$/);
  const workflow = main.getByRole("region", { name: "Would your customers switch?" });
  await expect(workflow.getByRole("heading", { level: 2 })).toBeInViewport();
  await expect(workflow.getByRole("heading", { level: 3 })).toHaveText([
    "Find what’s at risk",
    "Check what transfers",
    "Talk to a reader",
    "Test the import",
  ]);
  await expect(workflow.getByRole("link", { name: "Pocket case file" })).toHaveAttribute("href", "/startup-graveyard/pocket");
  await expect(main.getByRole("link", { name: "See the decision board", exact: false })).toHaveAttribute("href", "/demo?view=decisions");
  await expect(main.getByRole("searchbox")).toHaveCount(0);
});

test("published case URLs remain public, attributed and discoverable in the sitemap", async ({ page, request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  for (const item of archiveCases) {
    const href = `/startup-graveyard/${item.slug}`;
    expect(xml).toContain(href);
    expect((await page.goto(href))?.status()).toBe(200);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1, name: item.name, exact: true })).toBeVisible();
    for (const source of item.sources) {
      await expect(main.locator(`a[href="${source.url}"]`).first()).toBeVisible();
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(href + "$"));
  }
});

test("mobile readers can compare tools and follow research links without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/startup-graveyard");
  const comparison = page.getByRole("region", { name: "Which feature should you build first?" });
  const cards = comparison.getByRole("article");
  await expect(cards).toHaveCount(2);
  for (const card of await cards.all()) {
    const bounds = await card.boundingBox();
    expect(bounds?.x).toBeGreaterThanOrEqual(0);
    expect(bounds ? bounds.x + bounds.width : Infinity).toBeLessThanOrEqual(390);
  }
  await expect(comparison.getByText("Decision matrix", { exact: true })).toBeVisible();
  await expect(comparison.getByRole("link", { name: "Test your idea" })).toHaveAttribute("href", "/join");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("link", { name: "Test your idea", exact: true }).first()).toHaveAttribute("href", "/join");
  await context.close();
});


test("research examples update the evidence and save state", async ({ page }) => {
  await page.goto("/startup-graveyard");
  await page.getByRole("button", { name: "Pricing", exact: true }).click();
  await expect(page.getByRole("link", { name: "RethinkDB" })).toHaveAttribute("href", "/startup-graveyard/rethinkdb");
  await expect(page.getByText("What would people pay for?", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Pricing research guide/ })).toHaveAttribute("href", "/market-research");
  await page.getByRole("button", { name: "Save example", exact: true }).click();
  await expect(page.getByRole("button", { name: "Saved", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "First release", exact: true }).click();
  await expect(page.getByRole("button", { name: "Save example", exact: true })).toHaveAttribute("aria-pressed", "false");
});
