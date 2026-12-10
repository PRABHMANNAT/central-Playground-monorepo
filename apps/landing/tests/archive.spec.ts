import { expect, test } from "@playwright/test";
import { archiveCases } from "../lib/archive-cases";

test("the evidence diagram keeps the source, outcome and interview prompt together", async ({ page }) => {
  await page.goto("/startup-graveyard");
  const desk = page.getByRole("region", { name: "Follow the evidence" });
  for (const item of archiveCases) {
    await desk.getByLabel("Explore a case").selectOption(item.slug);
    await expect(desk.getByRole("link", { name: item.name, exact: true })).toHaveAttribute("href", `/startup-graveyard/${item.slug}`);
    await expect(desk.locator("blockquote")).toContainText(item.question);
    await expect(desk.getByText(item.outcome, { exact: true })).toBeVisible();
    await expect(desk.getByText(item.date, { exact: true })).toBeVisible();
    await expect(desk.locator('a[href^="https://"]')).toHaveCount(item.sources.length);
    for (const source of item.sources) {
      await expect(desk.getByRole("link", { name: source.title, exact: false })).toHaveAttribute("href", source.url);
    }
  }
});

test("archived case links are public, attributed and discoverable in the sitemap", async ({ page, request }) => {
  await page.goto("/startup-graveyard");
  const main = page.getByRole("main");
  const caseLinks = main.locator('a[href^="/startup-graveyard/"]');
  await expect(caseLinks.first()).toBeVisible();
  const hrefs = await caseLinks.evaluateAll(links => [...new Set(links.map(link => link.getAttribute("href")!))]);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  for (const href of hrefs) {
    expect(xml).toContain(href);
    expect((await page.goto(href))?.status()).toBe(200);
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(main.locator('a[href^="https://"]').first()).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(href + "$"));
  }
});

test("the archive combines the search and outcome filters and can reset an empty result", async ({ page }) => {
  await page.goto("/startup-graveyard");
  const main = page.getByRole("main");
  const search = main.getByLabel("Search cases", { exact: true });
  await main.getByText("Search published stories", { exact: false }).click();
  const outcome = main.getByRole("combobox", { name: "Outcome", exact: true });
  await search.fill("RethinkDB");
  const rethink = main.locator('a[href="/startup-graveyard/rethinkdb"]').first();
  await expect(rethink).toBeVisible();
  await outcome.selectOption({ label: "Product shutdown" });
  await expect(main.getByText("No cases match your search.", { exact: true })).toBeVisible();
  await main.getByRole("button", { name: "Clear filters" }).click();
  await expect(search).toHaveValue("");
  await expect(outcome.locator("option:checked")).toHaveText("All outcomes");
  await rethink.click();
  await expect(main.getByRole("heading", { level: 1, name: "RethinkDB", exact: true })).toBeVisible();
  await expect(main.getByRole("heading", { name: "Primary sources" })).toBeVisible();
});
