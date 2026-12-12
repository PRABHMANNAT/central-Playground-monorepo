import { expect, test } from "@playwright/test";

test("the workspace preview shares the product page and returns to the signup study", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Interactive Playground preview", exact: true })).toHaveCount(0);
  await page.goto("/demo");
  const preview = page.getByRole("region", { name: "Interactive Playground preview", exact: true });
  await preview.getByRole("button", { name: "Atlas", exact: true }).click();
  await preview.getByRole("button", { name: "Validate an idea", exact: true }).click();
  await expect(preview).toContainText("Test whether a student can explain their own contribution", { timeout: 10_000 });
  await preview.getByRole("link", { name: "Full walkthrough" }).click();
  await expect(page).toHaveURL(/\/product#walkthrough$/);
  await expect(page.getByRole("heading", { name: "Inside a signup study." })).toBeInViewport();
});

test("demo findings have shareable URLs and a text report", async ({ page }) => {
  await page.goto("/demo?finding=signup-label");
  const main = page.getByRole("main");
  await expect(main).toContainText(/scripted/i);
  const secondFinding = main.getByRole("button", { name: "Inspect offer handoff" });
  await secondFinding.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/[?&]finding=signup-handoff/);
  await page.reload();
  await expect(secondFinding).toHaveAttribute("aria-pressed", "true");
  await expect(main.getByRole("img", { name: /no selected pass information/ })).toBeVisible();
  await main.getByRole("link", { name: "Read text report" }).click();
  await expect(page).toHaveURL(/#session-report$/);
  await expect(page.locator("#session-report")).toContainText(/signup/i);
  await expect(main.locator('a[href="/join?question=signup"]').first()).toBeVisible();
});

test("the scripted session plays and pauses on request", async ({ page }) => {
  await page.goto("/demo?view=theatre");
  const play = page.getByRole("button", { name: "Play replay", exact: true });
  await expect(play).toBeVisible();
  await play.click();
  const pause = page.getByRole("button", { name: "Pause replay", exact: true });
  await expect(pause).toBeVisible();
  await pause.click();
  await expect(play).toBeVisible();
});

test("phone visitors can alternate between the conversation and evidence", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/demo");
  const main = page.getByRole("main");
  await main.getByRole("button", { name: "Conversation", exact: true }).click();
  await expect(main.getByRole("button", { name: "Inspect offer handoff" })).toBeVisible();
  await main.getByRole("button", { name: "Evidence", exact: true }).click();
  await expect(main.getByRole("img", { name: /name field under inspection/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("each evidence view can be opened without signing in", async ({ page }) => {
  const views = [
    { view: "market", title: "Market comparison." },
    { view: "people", title: "Interview brief." },
    { view: "decisions", title: "This week’s decisions." },
  ];
  for (const { view, title } of views) {
    await page.goto(`/demo?view=${view}`);
    await expect(page).toHaveURL(new RegExp(`/product\\?view=${view}#walkthrough$`));
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
});

test("a founder can move from participant screening to a retest and finish the walkthrough", async ({ page }) => {
  await page.goto("/demo?view=people");
  const study = page.getByRole("region", { name: "Interactive JobPitch study" });
  await study.getByRole("button", { name: "Review sample invitation" }).click();
  await study.getByRole("button", { name: "Preview meeting handoff" }).click();
  await expect(study.getByRole("link", { name: "Open Playground Meet" })).toHaveAttribute("href", "https://playground-meet.vercel.app/");
  await study.getByRole("button", { name: "Decision board", exact: true }).click();
  await study.getByRole("button", { name: "Review example retest" }).click();
  await expect(study.getByRole("button", { name: "Example retest reviewed" })).toBeDisabled();
  await study.getByRole("button", { name: "Finish walkthrough" }).click();
  await expect(study.getByRole("status")).toContainText("Walkthrough complete");
  await expect(study.getByRole("link", { name: "Try this in your workspace" })).toHaveAttribute("href", "/join?question=signup");
});
