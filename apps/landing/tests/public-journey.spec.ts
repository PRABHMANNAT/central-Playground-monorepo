import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1440]) {
  test(`public journey and walkthrough at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    for (const path of ["/", "/product", "/startup-graveyard", "/tech-solutions", "/about"]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const header = page.getByRole("banner");
      await expect(header.getByRole("link", { name: "Demo", exact: true })).toHaveCount(0);
      await expect(page.locator("footer.pg-footer h2")).toHaveText(["Product", "Resources", "Company", "Support"]);
      await expect(page.locator('footer.pg-footer a[href="/product#walkthrough"]')).toBeVisible();
      const overflow = await page.evaluate(() => {
        const errors = [];
        if (document.documentElement.scrollWidth > innerWidth) errors.push("document");
        for (const node of document.querySelectorAll("main h1, main h2, .pg-navbar, .pg-footgrid, #study-console")) {
          const rect = node.getBoundingClientRect();
          if (rect.left < -1 || rect.right > innerWidth + 1) errors.push(node.textContent?.slice(0, 50));
        }
        return errors;
      });
      expect(overflow, path).toEqual([]);
    }
    await page.locator("footer.pg-footer").getByText("Try the walkthrough").click();
    await expect(page.locator("#study-title")).toBeInViewport();
    const study = page.getByRole("region", { name: "Interactive JobPitch study" });
    await study.getByRole("button", { name: "Decision board", exact: true }).click();
    await expect(page).toHaveURL(/product[?]view=decisions#walkthrough$/);
    await expect(study.getByRole("heading", { name: "This week’s decisions." })).toBeVisible();
  });
}
