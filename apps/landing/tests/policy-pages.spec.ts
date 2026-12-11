import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const policies = [
  { path: "/trust", name: "Trust", title: "Trust & research", image: "trust" },
  { path: "/privacy", name: "Privacy", title: "Privacy notice", image: "privacy" },
  { path: "/terms", name: "Terms", title: "Terms of use", image: "terms" },
  { path: "/cookies", name: "Cookies", title: "Cookies & storage", image: "cookies" },
];

for (const policy of policies) for (const width of [390, 1058]) {
  test(`${policy.name} has a readable illustrated hero and working contents at ${width}px`, async ({ page }) => {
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
    await expect(page.locator('#page-content > aside > p')).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Contact Playground Write to our team" })).toHaveAttribute("href", policy.path === "/privacy" || policy.path === "/cookies" ? "/contact?topic=privacy" : "/contact");
    const audit = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(audit.violations.map(item => ({ id: item.id, targets: item.nodes.map(node => node.target) }))).toEqual([]);
    await page.locator('main > header a[href="#page-content"]').click();
    await expect(page).toHaveURL(/#page-content$/);
    if (width < 650) {
      const contents = page.locator("details").filter({ has: page.locator("summary", { hasText: "On this page" }) });
      await contents.locator("summary").click();
      await contents.getByRole("link").last().click();
    } else {
      await page.getByRole("navigation", { name: "On this page", exact: true }).getByRole("link").last().click();
    }
    await expect(page).toHaveURL(/#section-\d+$/);
    const destination = await page.evaluate(() => {
      const target = document.querySelector(location.hash);
      return target?.getBoundingClientRect().top;
    });
    expect(destination).toBeGreaterThanOrEqual(90);
    const lastTitle = await page.locator('article > section').last().locator('h2').textContent();
    await expect(page.locator('#page-content aside a[aria-current="location"]').first()).toHaveText(lastTitle!);
  });
}

test("policy navigation and mobile contents work without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/terms");
  await page.getByRole("navigation", { name: "Policies", exact: true }).getByRole("link", { name: "Privacy", exact: true }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole("heading", { level: 1, name: "Privacy notice" })).toBeVisible();
  await page.locator("summary", { hasText: "On this page" }).click();
  await page.locator("details").getByRole("link").last().click();
  await expect(page).toHaveURL(/#section-7$/);
  await context.close();
});
