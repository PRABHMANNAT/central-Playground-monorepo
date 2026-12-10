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

test('project enquiry sends the project topic and reports delivery errors and success', async ({ page }) => {
  await page.goto('/tech-solutions');
  let attempts = 0;
  await page.route('**/api/contact', async route => {
    const payload = route.request().postDataJSON();
    expect(payload.topic).toBe('project');
    expect(payload.email).toBe('visitor@example.com');
    attempts++;
    await route.fulfill({ status: attempts === 1 ? 503 : 200, contentType: 'application/json', body: JSON.stringify(attempts === 1 ? { error: 'Please try again.' } : { accepted: true }) });
  });
  await expect(page.getByLabel('What is your message about?')).toHaveCount(0);
  await page.getByLabel('Your reply email').fill('visitor@example.com');
  await page.getByLabel('Tell us about your idea').fill('I need a website for my small business.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('#project [role=alert]')).toContainText('Please try again.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('#project [role=status]')).toContainText('delivered');
});
