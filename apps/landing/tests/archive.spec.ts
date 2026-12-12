import { expect, test } from "@playwright/test";
import { archiveCases } from "../lib/archive-cases";

test("the graveyard introduces research and leads to the decision workflow", async ({ page }) => {
  await page.goto("/startup-graveyard");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Startup Graveyard");
  await expect(main.getByRole("link", { name: "Test your idea", exact: true }).first()).toHaveAttribute("href", "/join");
  await main.getByRole("link", { name: "See how it works", exact: false }).click();
  await expect(page).toHaveURL(/#how-it-works$/);
  const workflow = main.getByRole("region", { name: "Is your idea ready to launch?" });
  await expect(workflow.getByRole("heading", { level: 2 })).toBeInViewport();
  await expect(workflow.getByRole("heading", { level: 3 })).toHaveText([
    "Describe your idea",
    "Compare similar startups",
    "Meet an industry expert",
    "Check before launch",
  ]);
  await expect(main.locator("#database-title")).toHaveText("300,000 failed startups");
  await expect(main.locator("figure figcaption").filter({ hasText: "Gagan" })).toContainText("Marketing at FieldsAI");
  await expect(workflow).not.toContainText("Pocket");
  await expect(workflow).toContainText("Playground Meet");
  await expect(main.getByRole("link", { name: "Try Playground", exact: true })).toHaveAttribute("href", "/join");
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
  const comparison = page.getByRole("region", { name: "Make product decisions with evidence." });
  const cards = comparison.getByRole("article");
  await expect(cards).toHaveCount(2);
  for (const card of await cards.all()) {
    const bounds = await card.boundingBox();
    expect(bounds?.x).toBeGreaterThanOrEqual(0);
    expect(bounds ? bounds.x + bounds.width : Infinity).toBeLessThanOrEqual(390);

    await expect(card.getByRole("listitem")).toHaveCount(10);
    expect(await card.locator("h3").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await expect(comparison.getByRole("link", { name: "Test your idea" })).toHaveAttribute("href", "/join");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("link", { name: "Test your idea", exact: true }).first()).toHaveAttribute("href", "/join");
  await context.close();
});


test("the archive explains matching and shows a static research brief", async ({ page }) => {
  await page.goto("/startup-graveyard");
  await expect(page.locator("#method + section h2")).toHaveText("How Playground uses the Startup Graveyard for you");
  const brief = page.getByRole("region", { name: "Playground Market Intelligence" });
  await expect(brief.getByText("Next interview", { exact: true })).toBeVisible();
  await expect(brief.getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("main")).not.toContainText("Pocket");
});
