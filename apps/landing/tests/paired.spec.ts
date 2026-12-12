import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

const product = process.env.PAIRED_PRODUCT_ORIGIN;
test.skip(!product || !/^http:\/\/localhost:\d+$/.test(product) || !/^http:\/\/localhost:\d+$/.test(process.env.PLAYWRIGHT_BASE_URL ?? ""), "Requires paired local development servers.");

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url()).toBe(true);
}

for (const width of [390, 1440]) for (const role of ["founder", "tester"]) {
  test(role + " joins, edits and signs back in at " + width, async ({ page }) => {
    test.setTimeout(100_000);
    await page.setViewportSize({ width, height: 900 });
    const email = randomUUID() + "@example.test";
    const password = randomUUID();
    await page.goto("/product");
    await page.locator("main").getByText("Join workspace", { exact: true }).first().click();
    await page.getByRole("link", { name: new RegExp("^" + role, "i") }).click();
    await fits(page);
    await page.getByLabel("Email address").fill(email);
    await page.locator('[name="password"]').fill(password);
    await page.getByRole("button", { name: "Create workspace" }).click();
    await page.waitForURL(product + "/setup**");
    await fits(page);
    await page.getByLabel("Your name").fill("Casey Test");
    if (role === "founder") {
      await page.getByLabel("Website (optional)").fill("http://localhost:5188");
      await page.getByRole("button", { name: "Import details" }).click();
      await expect(page.getByRole("status")).toContainText("couldn’t read");
      await page.getByRole("button", { name: "Skip website" }).click();
      if (width === 1440) {
        await page.getByLabel("Website (optional)").fill("https://example.com");
        await page.getByRole("button", { name: "Import details" }).click();
        await expect(page.getByLabel("Business name")).toHaveValue("Example Domain", { timeout: 12000 });
        await expect(page.getByLabel("Short description")).not.toHaveValue("");
      }
      await page.getByLabel("Business name").fill("Casey Tools");
      await page.getByLabel("Short description").fill("Compare two reading lists.");
    } else {
      await page.getByLabel("Country").fill("India");
      await page.getByLabel("Time zone").fill("Asia/Kolkata");
      await page.getByLabel("Interests").fill("Books");
    }
    await page.getByRole("button", { name: "Open workspace" }).click();
    await page.waitForURL(product + "/" + role + "**");
    await expect(page.locator("main h1").first()).toContainText(role === "founder" ? "Dashboard" : "Tester workspace");
    await fits(page);
    await page.goto(product + (role === "founder" ? "/tester" : "/founder"));
    await page.waitForURL(product + "/" + role + "**");
    if (role === "tester") {
      await page.goto("/workspace/watchlist");
      await page.waitForURL(product + "/tester**");
    }
    await page.goto(product + "/profile");
    await fits(page);
    await page.getByLabel("Your name").fill("Casey Updated");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Profile saved" })).toBeVisible();
    await page.getByRole("button", { name: "Sign out", exact: true }).last().click();
    await page.waitForURL("**/sign-in");
    await page.getByLabel("Email address").fill(email);
    await page.locator('[name="password"]').fill(password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(product + "/" + role + "**");
    await page.goto(product + "/profile");
    await expect(page.getByLabel("Your name")).toHaveValue("Casey Updated");
    await expect(page.getByLabel(role === "founder" ? "Business name" : "Interests")).toHaveValue(role === "founder" ? "Casey Tools" : "Books");
  });
}
