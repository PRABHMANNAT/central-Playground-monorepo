import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const policies = [
  { path: "/trust", name: "Trust", title: "Trust & research", image: "trust", sections: 4 },
  { path: "/privacy", name: "Privacy", title: "Privacy notice", image: "privacy", sections: 7 },
  { path: "/terms", name: "Terms", title: "Terms of use", image: "terms", sections: 6 },
  { path: "/cookies", name: "Cookies", title: "Cookies & storage", image: "cookies", sections: 3 },
];

for (const policy of policies) for (const width of [390, 1058]) {
  test(`${policy.name} keeps its policy content in one readable paper panel at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(policy.path);
    await expect(page.getByRole("heading", { level: 1, name: policy.title, exact: true })).toBeVisible();
    const image = page.locator(`main > header img[src*="${policy.image}-hero"]`);
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    expect((await page.locator("main > header").boundingBox())!.height).toBeLessThan(width > 650 ? 500 : 650);
    const navigation = page.getByRole("navigation", { name: "Policies", exact: true });
    await expect(navigation.locator('[aria-current="page"]')).toHaveText(policy.name);
    await expect(navigation.getByRole("link")).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('#page-content > header, #page-content > aside')).toHaveCount(0);
    await expect(page.getByText("The details", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "On this page", exact: true })).toHaveCount(0);
    await expect(page.locator('#page-content article')).toHaveCount(1);
    await expect(page.locator('#page-content article').getByRole("heading", { level: 2, name: policy.title, exact: true })).toBeVisible();
    await expect(page.locator('#page-content article > section')).toHaveCount(policy.sections);
    const support = page.getByRole("region", { name: /^Questions about/ });
    await expect(support.getByRole("link", { name: "Contact Playground", exact: true })).toHaveAttribute("href", policy.path === "/privacy" || policy.path === "/cookies" ? "/contact?topic=privacy" : "/contact");
    const artwork = support.locator(`img[src*="${policy.image}-support"]`);
    await artwork.scrollIntoViewIfNeeded();
    await expect.poll(() => artwork.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    const audit = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(audit.violations.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) }))).toEqual([]);
    await page.locator('main > header a[href="#page-content"]').click();
    await expect(page).toHaveURL(/#page-content$/);
    await page.evaluate(() => { location.hash = document.querySelector('article > section:last-of-type')!.id; });
    await expect(page).toHaveURL(/#section-\d+$/);
    const destination = await page.evaluate(() => {
      const target = document.querySelector(location.hash);
      return target?.getBoundingClientRect().top;
    });
    expect(destination).toBeGreaterThanOrEqual(90);
    await expect(page.locator('article > section').last().getByRole("heading", { level: 3 })).toBeVisible();
  });
}

test("policy navigation and direct section links work without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/terms");
  await page.getByRole("navigation", { name: "Policies", exact: true }).getByRole("link", { name: "Privacy", exact: true }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { level: 1, name: "Privacy notice" })).toBeVisible();
  await page.locator('main > header a[href="#page-content"]').click();
  await expect(page).toHaveURL(/#page-content$/);
  await expect(page.locator('#page-content article').getByRole("heading", { level: 2, name: "Privacy notice", exact: true })).toBeVisible();
  await page.goto("/privacy#section-7");
  await expect(page).toHaveURL(/#section-7$/);
  await expect(page.locator('#section-7').getByRole("heading", { level: 3 })).toBeVisible();
  await context.close();
});
