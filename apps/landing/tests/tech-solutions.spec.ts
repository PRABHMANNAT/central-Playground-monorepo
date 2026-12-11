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

for (const path of ['/tech-solutions', '/contact']) {
  test(`the ${path} project dialog provides all three contact options`, async ({ page }) => {
    await page.goto(path);
    const trigger = page.getByRole('banner').getByRole('button', { name: 'Discuss your project' });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const whatsapp = dialog.getByRole('link', { name: /Chat with us on WhatsApp/ });
    await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\/61402355064\?text=/);
    await expect(whatsapp).toHaveAttribute('target', '_blank');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();

    await trigger.click();
    await dialog.getByRole('link', { name: /Send us the details/ }).click();
    await expect(page).toHaveURL(path === '/contact' ? /\?topic=project#contact-form$/ : /#project$/);
    await expect(page.getByLabel('Your reply email')).toBeVisible();
    if (path === '/contact') await expect(page.getByLabel('What is your message about?')).toHaveValue('project');

    await trigger.click();
    await dialog.getByRole('link', { name: /Book a discovery call/ }).click();
    await expect(page).toHaveURL(/\/schedule-project$/);
    await expect(page.getByLabel('Preferred date')).toBeVisible();
  });
}

test('the call form sends a local date and time and waits for confirmed delivery', async ({ page }) => {
  let attempts = 0;
  await page.route('**/api/contact', async route => {
    expect(route.request().postDataJSON()).toMatchObject({
      kind: 'call_request',
      email: 'visitor@example.com',
      name: 'Example Visitor',
      preferredAt: expect.stringMatching(/T.*Z$/),
      timeZone: expect.any(String),
    });
    attempts++;
    await route.fulfill({
      status: attempts === 1 ? 503 : 200,
      json: attempts === 1 ? { error: 'Please try again.' } : { accepted: true },
    });
  });
  await page.goto('/schedule-project');
  await page.getByLabel('Your name').fill('Example Visitor');
  await page.getByLabel('Your reply email').fill('visitor@example.com');
  await page.getByLabel('Preferred date').fill(new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10));
  await page.getByLabel('Preferred time (your local time)').fill('14:30');
  const requestCall = page.getByRole('button', { name: 'Request a call' });
  await requestCall.click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Please try again.');
  await expect(page.getByLabel('Preferred time (your local time)')).toHaveValue('14:30');
  await requestCall.click();
  await expect(page.getByRole('status')).toContainText('We’ll reply by email to confirm a time.');
});

test('service previews wrap and capability links lead to their service descriptions', async ({ page }) => {
  await page.goto('/tech-solutions');
  const previews = page.locator('#service-previews');
  await previews.getByRole('button', { name: 'Previous service' }).focus();
  await previews.getByRole('button', { name: 'Previous service' }).click();
  await expect(previews.getByRole('heading', { name: 'Mobile Apps' })).toBeVisible();
  await previews.getByRole('link', { name: 'Explore service' }).click();
  await expect(page).toHaveURL(/#project$/);
  await expect(page.getByLabel('Your reply email')).toBeInViewport();
  await previews.getByRole('button', { name: 'Next service' }).focus();
  await previews.getByRole('button', { name: 'Next service' }).click();
  await expect(previews.getByRole('heading', { name: 'Websites & E-commerce' })).toBeVisible();
});

test('the website loop and service previews autoplay while visible and rest offscreen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/tech-solutions');
  const portfolio = page.getByRole('region', { name: 'Website concepts' });
  await portfolio.scrollIntoViewIfNeeded();
  await expect(portfolio).toHaveAttribute('data-resting', 'false');
  await expect(portfolio).toHaveCSS('scrollbar-width', 'none');
  await expect(page.getByRole('button', { name: 'Next website concepts' })).toHaveCount(0);

  const gallery = page.locator('#service-previews');
  const stage = gallery.locator('[data-service-stage]');
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-resting', 'false');
  await expect(stage).toHaveAttribute('data-service-stage', '0');
  for (const expected of ['1', '2', '3', '4', '5', '0']) {
    await page.clock.runFor(6500);
    await expect(stage).toHaveAttribute('data-service-stage', expected);
  }
  await expect(gallery.locator('video')).not.toHaveAttribute('controls', '');
  const pause = gallery.getByRole('button', { name: 'Pause service animation' });
  await pause.focus();
  await pause.click();
  await page.clock.runFor(20000);
  await expect(stage).toHaveAttribute('data-service-stage', '0');
  await expect(stage).toHaveAttribute('data-resting', 'true');
  await page.locator('h1').scrollIntoViewIfNeeded();
  await expect(portfolio).toHaveAttribute('data-resting', 'true');
});
