import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('tech solutions helps visitors choose a starting point and reach the enquiry form', async ({ page }) => {
  await page.goto('/tech-solutions');
  await expect(page.getByRole('heading', { name: 'The right engineers for your next launch.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Get found locally' })).toBeVisible();
  await expect(page.locator('#website-showcase + figure')).toContainText('Gagan');
  await expect(page.locator('[aria-labelledby="finder-title"] article p strong')).toHaveCount(3);
  await expect(page.locator('#project-title')).toHaveText('Let’s plan your launch.');
  const retail = page.getByRole('article', { name: 'Retail POS & inventory management' });
  await expect(retail).toContainText('Cin7');
  await expect(retail.getByRole('listitem')).toHaveCount(4);
  await expect(retail.getByRole('listitem').first()).toHaveText('Connect your point of sale, inventory and online store.');
  await expect(page.locator('#services article').last()).toHaveAttribute('id', 'retail-systems');
  await expect(page.locator('#data-ai + #retail-systems img')).toHaveAttribute('src', /service-retail/);
  await expect(page.locator('#services article li')).toHaveCount(16);
  await expect(page.locator('main').getByRole('link', { name: 'Book a discovery call', exact: true })).toHaveAttribute('href', '/schedule-project');
  await page.getByRole('link', { name: 'Tell us what you need' }).click();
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
    const retail = page.locator('#retail-systems');
    const [card, grid] = await Promise.all([retail.boundingBox(), retail.locator('..').boundingBox()]);
    expect(card?.width).toBeCloseTo(grid!.width, 0);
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
    await expect(page.getByRole('group', { name: 'Choose a date' })).toBeVisible();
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
  await page.getByLabel('Preferred time (your local time)').fill('14:30');
  const requestCall = page.getByRole('button', { name: 'Request a call' });
  await requestCall.click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Choose a preferred date on the calendar.');
  const { dateLabel, nextMonth } = await page.evaluate(() => {
    const today = new Date();
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2);
    return {
      dateLabel: new Intl.DateTimeFormat('en-AU', { dateStyle: 'full' }).format(date),
      nextMonth: date.getMonth() !== today.getMonth(),
    };
  });
  const calendar = page.getByRole('group', { name: 'Choose a date' });
  if (nextMonth) await calendar.getByRole('button', { name: 'Next month' }).click();
  await calendar.getByRole('button', { name: dateLabel }).click();
  await requestCall.click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Please try again.');
  await expect(page.getByLabel('Preferred time (your local time)')).toHaveValue('14:30');
  await requestCall.click();
  await expect(page.getByRole('status')).toContainText('We’ll reply by email to confirm a time.');
});

test('the saved service animation is not displayed on the page', async ({ page }) => {
  await page.goto('/tech-solutions');
  await expect(page.locator('#service-previews')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'See what we can build.' })).toHaveCount(0);
});

test('the website marquee loops and supports manual browsing with reduced motion', async ({ page }) => {
  await page.goto('/tech-solutions');
  const portfolio = page.getByRole('region', { name: 'Delivered projects' });
  await expect(page.locator('#website-showcase > p')).toContainText('websites and custom software');
  await expect(portfolio.getByRole('heading', { name: 'Noctra · Night-sky editorial' })).toHaveCount(1);
  await expect(portfolio.getByRole('heading', { name: 'Latte Haven · Coffee tasting' })).toHaveCount(1);
  await expect(portfolio.getByRole('heading', { name: /Above · Property showcase|Latte Haven Journal/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Pause website animation/ })).toHaveCount(0);
  await expect(page.locator('#services a')).toHaveCount(0);
  const track = portfolio.locator(':scope > div');
  await expect(track).toHaveCSS('animation-name', 'none');
  await portfolio.evaluate(rail => rail.scrollLeft = 300);
  await expect.poll(() => portfolio.evaluate(rail => rail.scrollLeft)).toBeGreaterThan(0);
  const quote = page.locator('main blockquote');
  await expect(quote).toContainText('saved us over A$80,000');
  await quote.scrollIntoViewIfNeeded();
  await expect(quote.locator('[data-revealed] span').first()).toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.mouse.move(1, 1);
  await portfolio.scrollIntoViewIfNeeded();
  await expect(track).toHaveCSS('animation-play-state', 'running');
  await expect.poll(() => track.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeLessThan(-1);
  await portfolio.hover();
  await expect(track).toHaveCSS('animation-play-state', 'paused');
});

test('capabilities use a chalkboard hover and respect reduced motion', async ({ page }) => {
  await page.goto('/tech-solutions');
  const tile = page.getByRole('link', { name: 'Websites', exact: true });
  await tile.hover();
  await expect(tile).toHaveCSS('background-color', 'rgb(6, 6, 7)');
  await expect(tile).toHaveCSS('color', 'rgb(255, 253, 244)');
  await expect(tile).toHaveCSS('transform', 'none');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Keep moving the pointer while the page hydrates and the media query changes.
  let x = 20;
  await expect.poll(async () => {
    x = x === 20 ? 30 : 20;
    await tile.hover({ position: { x, y: 15 } });
    return tile.evaluate(el => !new DOMMatrix(getComputedStyle(el).transform).isIdentity);
  }).toBe(true);
  await page.mouse.move(4, 4);
  await expect(tile).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
});
