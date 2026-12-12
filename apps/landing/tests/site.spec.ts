import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const routes = [
  "/", "/startups", "/about", "/run-a-test", "/waitlist", "/become-a-tester",
  "/product", "/demo", "/market-research", "/simulation-theatre", "/human-research",
  "/startup-graveyard", "/pricing", "/contact", "/trust", "/privacy", "/terms", "/cookies",
];
const widths = [320, 375, 390, 430, 768, 1024, 1440, 1728];

for (const width of widths) {
  test(`home layout at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));
    expect((await page.goto("/"))?.status()).toBe(200);
    const main = page.getByRole("main");
    const heading = main.getByRole("heading", { name: "Test your idea with real people.", level: 1 });
    await expect(heading).toBeVisible();
    const join = main.getByRole("link", { name: "Join workspace", exact: true }).first();
    const demo = main.getByRole("link", { name: "Explore the demo", exact: true }).first();
    await expect(join).toHaveAttribute("href", "/join");
    await expect(demo).toHaveAttribute("href", "/product#walkthrough");
    for (const item of [heading, join, demo]) {
      const rect = await item.boundingBox();
      expect(rect).not.toBeNull();
      expect(rect!.x).toBeGreaterThanOrEqual(-1);
      expect(rect!.x + rect!.width).toBeLessThanOrEqual(width + 1);
      expect(rect!.y + rect!.height).toBeLessThanOrEqual(900);
    }
    await expect(page.locator("#how-it-works")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
    if (width === 375 || width === 1440) {
      await page.screenshot({ path: testInfo.outputPath(`homepage-${width}.png`) });
    }
  });
}
for (const route of routes) {
  test(`route and accessibility: ${route}`, async ({ page, request }) => {
    expect((await page.goto(route))?.status()).toBe(200);
    await expect(page).toHaveTitle(/Playground/);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      audit.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
    const links = await page.locator("a[href]").evaluateAll((anchors) =>
      [...new Set(anchors.map((anchor) => anchor.getAttribute("href")!))],
    );
    for (const href of links) {
      expect(href.trim(), "A link must have a destination").not.toBe("");
      expect(href, "A link must have a real destination").not.toBe("#");
      expect(href).not.toMatch(/^javascript:/i);
      const target = new URL(href, page.url());
      if (target.origin !== new URL(page.url()).origin) continue;
      const response = await request.get(`${target.pathname}${target.search}`);
      expect(response.status(), href).toBeLessThan(400);
      if (target.hash) {
        const html = await response.text();
        const hasTarget = await page.evaluate(({ html, id }) =>
          new DOMParser().parseFromString(html, "text/html").getElementById(id) !== null,
          { html, id: decodeURIComponent(target.hash.slice(1)) },
        );
        expect(hasTarget, `Missing anchor target: ${href}`).toBe(true);
      }
    }
  });
}
for (const route of [
  "/startups",
  "/about",
  "/run-a-test",
  "/waitlist",
  "/become-a-tester",
]) {
  for (const width of [375, 768, 1440]) {
    test(`${route} fits ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const overflowing = await page.evaluate(() => ({
        doc: document.documentElement.scrollWidth,
        viewport: innerWidth,
        elements: [...document.querySelectorAll("main *")]
          .filter((el) => {
            const b = el.getBoundingClientRect();
            return b.width > 0 && (b.right > innerWidth + 2 || b.left < -2);
          })
          .map((el) => el.className)
          .slice(0, 8),
      }));
      expect(overflowing.doc, JSON.stringify(overflowing)).toBeLessThanOrEqual(
        width,
      );
    });
  }
}
test("mobile navigation works with keyboard and escape", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(navigation.getByRole("link")).toHaveText(["Software Solutions", "Startup Graveyard", "About", "Sign in"]);
  await expect(navigation.getByRole("link", { name: "Sign in", exact: true })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Join workspace", exact: true })).toHaveCount(0);
  await expect(page.getByRole("banner").getByRole("link", { name: "Join workspace", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toHaveCount(0);
  await expect(menu).toBeFocused();
  await menu.click();
  await expect(navigation.locator('a[href="/product"]')).toHaveCount(0);
  await navigation.getByRole("link", { name: "Startup Graveyard" }).click();
  await expect(page).toHaveURL(/\/startup-graveyard$/);
  await expect(
    page.getByRole("navigation", { name: "Mobile navigation" }),
  ).toHaveCount(0);
  await menu.click();
  await expect(navigation.getByRole("link")).toHaveText(["Home", "Software Solutions", "Startup Graveyard", "About", "Sign in"]);
  await expect(navigation.getByRole("link", { name: "Startup Graveyard" })).toHaveAttribute("aria-current", "page");
  await navigation.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
});
async function fillBrief(page: import("@playwright/test").Page) {
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": `e2e-${crypto.randomUUID()}`,
  });
  await page.getByLabel("Name").fill("Test Founder");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Product or prototype link").fill("https://example.com");
  await page
    .getByLabel("Who is it for?")
    .fill("Freelancers managing invoicing");
  await page
    .getByLabel("What do you want to find out?")
    .fill("Do users trust automatic sending?");
  await page.getByRole("checkbox", {
    name: "Add me to the Playground waitlist for early-access and launch updates.",
  }).check();
}
test("unconfigured intake preserves the brief and never claims delivery", async ({
  page,
}) => {
  await page.route("**/api/lead", (route) =>
    route.fulfill({ status: 503, json: { error: "Test requests aren’t open here yet." } }),
  );
  await page.goto("/run-a-test");
  await fillBrief(page);
  await page.getByRole("button", { name: "Request a test" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "We couldn’t confirm your request or waitlist signup. Please try again.",
  );
  await expect(page.getByLabel("Name")).toHaveValue("Test Founder");
  await expect(page.getByText("REQUEST RECEIVED / WAITLIST CONFIRMED", { exact: true })).toHaveCount(
    0,
  );
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save a copy of your request" }).click();
  expect((await download).suggestedFilename()).toBe(
    "playground-test-request.txt",
  );
});
test("confirmed delivery stays successful even when analytics fails", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.playgroundAnalytics = () => {
      throw new Error("provider unavailable");
    };
  });
  await page.route("**/api/lead", async (route) => {
    await route.fulfill({ json: { delivered: true, waitlisted: true } });
  });
  await page.goto("/run-a-test");
  await fillBrief(page);
  await page.getByRole("button", { name: "Request a test" }).click();
  await expect(
    page.getByText("REQUEST RECEIVED / WAITLIST CONFIRMED", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("main").getByRole("alert")).toHaveCount(0);
});
test("changed retries get a new key; unchanged retries keep the key", async ({
  page,
}) => {
  const keys: string[] = [];
  await page.route("**/api/lead", async (route) => {
    keys.push(route.request().headers()["idempotency-key"]);
    await route.fulfill({ status: 502, json: { error: "Not delivered" } });
  });
  await page.goto("/run-a-test");
  await fillBrief(page);
  await page.getByRole("button", { name: "Request a test" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "We couldn’t confirm your request or waitlist signup. Please try again.",
  );
  await page.getByRole("button", { name: "Request a test" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "We couldn’t confirm your request or waitlist signup. Please try again.",
  );
  await page
    .getByLabel("What do you want to find out?")
    .fill("An updated test question");
  await page.getByRole("button", { name: "Request a test" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "We couldn’t confirm your request or waitlist signup. Please try again.",
  );
  expect(keys).toHaveLength(3);
  expect(keys[0]).toBe(keys[1]);
  expect(keys[1]).not.toBe(keys[2]);
});
test("lead API rejects foreign origins and invalid data", async ({
  request,
  baseURL,
}) => {
  expect(
    (
      await request.post("/api/lead", {
        headers: { origin: "https://foreign.example" },
        data: {},
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/lead", {
        headers: {
          origin: baseURL!,
          "x-forwarded-for": `validation-${crypto.randomUUID()}`,
        },
        data: {
          name: "Founder",
          email: "bad",
          productUrl: "javascript:alert(1)",
          targetUser: "People",
          testGoal: "Trust",
          consent: true,
        },
      })
    ).status(),
  ).toBe(400);
  expect(
    (
      await request.post("/api/lead", {
        headers: { origin: baseURL! },
        data: "too long",
        maxRedirects: 0,
      })
    ).status(),
  ).toBe(415);
});
test("home and the demo report remain readable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { name: "Test your idea with real people.", level: 1 })).toBeVisible();
    await expect(main.getByRole("link", { name: "Join workspace", exact: true }).first()).toHaveAttribute("href", "/join");
    await main.getByRole("link", { name: "Explore the demo", exact: true }).first().click();
    await expect(page).toHaveURL(/\/product#walkthrough$/);
    await expect(page.locator("#session-report")).toContainText(/signup/i);
  } finally {
    await context.close();
  }
});
test("mobile pages and forms pass accessibility checks", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of ["/", "/demo", "/startup-graveyard", "/run-a-test", "/waitlist", "/become-a-tester"]) {
    await page.goto(route);
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      audit.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => n.target),
      })),
      route,
    ).toEqual([]);
  }
});

for (const route of [
  "/",
  "/startups",
  "/about",
  "/run-a-test",
  "/waitlist",
  "/become-a-tester",
]) {
  test(`text at 200% remains within the mobile page: ${route}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto(route);
    await page.addStyleTag({ content: "html{font-size:200%}" });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
  });
}

test("removed pages redirect to the homepage process and are absent from navigation and the sitemap", async ({ page, request }) => {
  await page.goto("/");
  for (const path of ["/sample-report", "/how-it-works"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe("/#how-it-works");
    await expect(page.locator(`a[href="${path}"]`)).toHaveCount(0);
  }
  const sitemap = await request.get("/sitemap.xml");
  const xml = await sitemap.text();
  expect(xml).not.toContain("sample-report");
  expect(xml).not.toContain("how-it-works");
  await page.goto("/how-it-works");
  await expect(page).toHaveURL(/\/#how-it-works$/);
  await expect(page.locator("#how-it-works")).toBeVisible();
});

test("reduced motion keeps the full story visible and disables scroll progress", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".site-reading-progress")).toBeHidden();
  await expect.poll(() => page.locator("[data-reveal]").evaluateAll((elements) =>
    elements.filter((element) => {
      const style = getComputedStyle(element);
      return style.opacity !== "1" || style.visibility === "hidden";
    }).length,
  )).toBe(0);
  await expect(page.getByRole("heading", { name: "Test your idea with real people.", level: 1 })).toBeVisible();
  await expect(page.locator("#how-it-works")).toBeVisible();
});

test("discovery files advertise the public site and exclude private workspace routes", async ({ request }) => {
  const [robots, sitemap, guide] = await Promise.all([
    request.get("/robots.txt"), request.get("/sitemap.xml"), request.get("/llms.txt"),
  ]);
  for (const response of [robots, sitemap, guide]) expect(response.status()).toBe(200);
  expect(await robots.text()).toMatch(/Sitemap:\s*https?:\/\/\S+\/sitemap\.xml/);
  const xml = await sitemap.text();
  expect(xml).toMatch(/<loc>https?:\/\/[^<]+\/product<\/loc>/);
  expect(xml).not.toMatch(/<loc>[^<]+\/(?:join|sign-in|workspace|api)(?:[</])/);
  expect(guide.headers()["content-type"]).toContain("text/plain");
  expect(await guide.text()).toMatch(/startup.graveyard/i);
});
