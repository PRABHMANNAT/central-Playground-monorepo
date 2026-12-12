import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const width of [320, 390, 768, 1050, 1440]) {
  test("illustrated entry stays readable at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/sign-in");
    await expect(page.getByRole("heading", { name: "Welcome back", exact: true })).toBeVisible();
    await expect(page.locator(".pg-header")).toBeHidden();
    await expect(page.locator(".pg-footer")).toBeHidden();
    await expect(page.getByLabel("Email address")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
    const landscape = page.locator('img[src*="playground-meadow"]');
    await expect(landscape).toBeVisible();
    await expect.poll(() => landscape.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const violations = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(violations.violations).toEqual([]);
  });
}

test("entry navigation retains demo context and restores marketing chrome", async ({ page }) => {
  await page.goto("/sign-in?question=signup");
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page).toHaveURL(/\/join\?question=signup$/);
  if (await page.getByRole("link", { name: /^Founder/ }).count()) await page.getByRole("link", { name: /^Founder/ }).click();
  await expect(page.locator('[name="question"]')).toHaveValue("Can a first-time visitor get through signup?");
  await page.getByRole("link", { name: "Playground home" }).click();
  await expect(page.locator(".pg-header")).toBeVisible();
  await expect(page.locator(".pg-footer")).toBeVisible();
});

test("email entry explains its JavaScript requirement without losing navigation", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/sign-in");
  await expect(page.getByRole("status")).toContainText("Enable JavaScript");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeHidden();
  await expect(page.getByRole("button", { name: "Show password" })).toBeHidden();
  await expect(page.getByRole("link", { name: "Playground home" })).toBeVisible();
  await context.close();
});

test("password visibility is keyboard accessible and never submits the form", async ({ page }) => {
  await page.goto("/sign-in");
  const password = page.getByLabel("Password", { exact: true });
  await password.fill("a-password-for-this-test");
  const reveal = page.getByRole("button", { name: "Show password" });
  await reveal.focus();
  await page.keyboard.press("Space");
  await expect(password).toHaveAttribute("type", "text");
  await expect(page.getByRole("button", { name: "Hide password" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(password).toHaveAttribute("type", "password");
  await expect(password).toHaveValue("a-password-for-this-test");
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.locator("form").getByRole("alert")).toHaveCount(0);
});

test("short screens keep controls reachable and reduced motion skips the entrance", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 568 });
  await page.goto("/sign-in");
  const card = page.getByRole("region", { name: "Welcome back" });
  expect(await card.evaluate(element => getComputedStyle(element).animationName)).toBe("none");
  await page.getByRole("link", { name: "Create an account" }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("link", { name: "Create an account" })).toBeInViewport();
  await page.getByRole("button", { name: "Sign in", exact: true }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("email entry reports invalid credentials without navigating away", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email address").fill("missing-account@example.org");
  await page.getByLabel("Password", { exact: true }).fill("incorrect-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  // The first account action may also initialize the isolated test database.
  await expect(page.locator("form").getByRole("alert")).toContainText("Check the email and password.", { timeout: 15_000 });
});

test("sign-in fits the reference viewport without a progress bar", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1050, height: 724 });
  await page.goto("/sign-in");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".site-reading-progress")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(724);
  const submit = await page.getByRole("button", { name: "Sign in", exact: true }).boundingBox();
  expect(submit!.y + submit!.height).toBeLessThanOrEqual(724);
});
