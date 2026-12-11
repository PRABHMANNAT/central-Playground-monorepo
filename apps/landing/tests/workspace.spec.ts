import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("a new founder can save evidence, record a decision and return to a private workspace", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(90000);
  const email = "workspace-" + randomUUID() + "@example.org",
    password = "local-test-" + randomUUID();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/join?question=signup");
  await page.getByLabel("Product or startup name").fill("Workspace acceptance");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: false }).fill(password);
  await expect(page.locator('[name="question"]')).toHaveValue(
    "Can a first-time visitor get through signup?",
  );
  await page.getByRole("button", { name: "Create workspace" }).click();
  await expect(page).toHaveURL(/\/workspace$/, { timeout: 30000 });
  const question = page
    .getByRole("article")
    .filter({ hasText: "Can a first-time visitor" });
  await expect(question).toBeVisible();
  await question.getByText("Edit question").click();
  await question.getByLabel("Status").selectOption("Decided");
  await question.getByRole("button", { name: "Save changes" }).click();
  await expect(question.getByRole("alert")).toContainText("reasoning");
  await question
    .getByLabel("Evidence or source")
    .fill("Session replay at 00:08.");
  await question
    .getByRole("combobox", { name: "Decision", exact: true })
    .selectOption("Build");
  await question
    .getByLabel("Reasoning")
    .fill("The source shows the label disappears.");
  await question.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page
      .getByRole("region", { name: "Decided" })
      .or(
        page
          .locator("section")
          .filter({ has: page.getByRole("heading", { name: /Decided/ }) }),
      )
      .getByRole("article"),
  ).toContainText("The source shows");
  await page
    .getByLabel("What do you want to find out?")
    .fill("Would customers pay for a second month?");
  await page.getByRole("button", { name: "Add question" }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  const other = await browser.newContext({ baseURL });
  const guest = await other.newPage();
  await guest.goto("/workspace");
  await expect(guest).toHaveURL(/\/sign-in$/);
  await guest.goto("/join");
  await guest
    .getByLabel("Product or startup name")
    .fill("Independent workspace");
  await guest
    .getByLabel("Email address")
    .fill("other-" + randomUUID() + "@example.org");
  await guest.getByLabel("Password").fill(password);
  await guest.getByRole("button", { name: "Create workspace" }).click();
  await expect(guest).toHaveURL(/\/workspace$/);
  await expect(guest.getByRole("article")).toHaveCount(0);
  await other.close();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  expect(errors).toEqual([]);
});
