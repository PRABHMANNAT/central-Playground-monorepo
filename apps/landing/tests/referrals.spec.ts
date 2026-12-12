import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

const product = process.env.PAIRED_PRODUCT_ORIGIN;
test.skip(!product || !/^http:\/\/localhost:\d+$/.test(product) || !/^http:\/\/localhost:\d+$/.test(process.env.PLAYWRIGHT_BASE_URL ?? ""), "Paired localhost only.");

test("reusable links only credit new authenticated accounts, once per role", async ({ page, browser, baseURL }) => {
  test.setTimeout(120000);
  const password = randomUUID();
  const create = async (tab: Page, link: string, email: string) => {
    await tab.goto(link);
    await tab.getByLabel("Email address").fill(email);
    await tab.locator('[name="password"]').fill(password);
    await tab.getByRole("button", { name: "Create workspace" }).click();
  };
  const setup = async (tab: Page, role: string) => {
    await tab.waitForURL(product + "/setup**");
    await tab.getByLabel("Your name").fill("Referral example");
    if (role === "founder") {
      await tab.getByLabel("Business name").fill("Referral test");
      await tab.getByLabel("Short description").fill("A reading list.");
    } else {
      await tab.getByLabel("Country").fill("India");
      await tab.getByLabel("Interests").fill("Reading");
    }
    await tab.getByRole("button", { name: "Open workspace" }).click();
    await tab.waitForURL(product + "/" + role + "**");
  };
  await page.goto(product + "/referrals");
  await expect(page).toHaveURL(/sign-in/);
  const owner = randomUUID() + "@example.test";
  await create(page, "/join?role=founder", owner);
  await setup(page, "founder");
  await page.goto(product + "/referrals");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: product });
  for (const role of ["founder", "tester"]) {
    const link = await page.getByLabel(role + " referral link", { exact: true }).inputValue();
    await page.getByRole("button", { name: "Copy " + role + " link" }).click();
    await expect(page.getByText("Link copied.").first()).toBeVisible();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(link);
    await page.reload();
    const card = page.getByRole("article").filter({ hasText: role === "tester" ? "Testers" : "Founders" });
    await expect(card).toContainText("0 signups");
    const ctx = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 } });
    const invited = await ctx.newPage();
    const email = randomUUID() + "@example.test";
    await create(invited, link, email);
    await invited.waitForURL(product + "/setup**");
    await page.reload();
    await expect(card).toContainText("1 signup");
    await expect(page.locator("body")).not.toContainText(email);
    await setup(invited, role);
    await invited.goto(product + "/referrals");
    expect(await invited.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(invited.getByText("0 signups")).toHaveCount(2);
    await ctx.clearCookies();
    await create(invited, link, email);
    await expect(invited.getByRole("alert").filter({ hasText: "could not be created" })).toBeVisible();
    await create(invited, link, owner);
    await expect(invited.getByRole("alert").filter({ hasText: "could not be created" })).toBeVisible();
    await ctx.close();
    await page.reload();
    await expect(card).toContainText("1 signup");
    await expect(page.getByLabel(role + " referral link", { exact: true })).toHaveValue(link);
  }
  expect((await page.request.get(product + "/api/internal/referrals")).status()).toBe(401);
  expect((await page.request.get("/api/local-referrals")).status()).toBe(401);
});
