import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('tech solutions helps visitors choose a starting point and reach the enquiry form', async ({ page }) => {
  await page.goto('/tech-solutions');
  const choice = page.getByRole('button', { name: 'There’s too much admin' });
  await choice.focus();
  await page.keyboard.press('Enter');
  await expect(choice).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#solution-idea')).toContainText('Workflow automation');
  await page.getByRole('link', { name: 'Talk through your situation' }).click();
  await expect(page).toHaveURL(/#project$/);
  await expect(page.getByLabel('Your reply email')).toBeVisible();
  await page.getByText('Do I need a technical brief?', { exact: true }).click();
  await expect(page.locator('details[open]')).toContainText('A description of the problem is enough');
});

for (const width of [1440, 768, 390, 320]) {
  test(`tech solutions is accessible without horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/tech-solutions');
    await expect(page.locator('main h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}
