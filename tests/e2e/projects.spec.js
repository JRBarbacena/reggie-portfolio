import { expect, test } from "@playwright/test";

const projectTitles = [
  "FlickSeats",
  "Islet",
  "Snips&Pics",
  "Hybrid Transparency: Open-Source ZK-SNARK Model",
];

test("Projects deep links, reloads, and presents the reviewed public catalog", async ({ page }, testInfo) => {
  if (testInfo.project.name === "mobile") {
    await page.setViewportSize({ width: 320, height: 720 });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });

  const heading = page.getByRole("heading", { level: 1, name: "Selected projects" });
  await page.goto("/projects");
  await expect(heading).toBeVisible();
  await page.reload();
  await expect(heading).toBeVisible();
  await expect(page).toHaveTitle("Selected projects | Reggie Portfolio");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content",
    "A selection of web, native macOS, and hardware-focused prototypes, alongside our blockchain thesis work.");
  await expect(page.locator(".site-nav__list a")).toHaveText(["Home", "Tech", "Projects", "Life"]);

  const terminal = page.locator("[data-terminal-output]");
  await expect(terminal).toHaveText("FlickSeats · Islet · Snips&Pics · Hybrid Transparency", { timeout: 750 });
  expect(await terminal.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);

  const catalog = page.getByRole("list", { name: "Project list" });
  await expect(catalog.getByRole("heading", { level: 2 })).toHaveText(projectTitles);
  await expect(catalog.getByText("Concept illustration", { exact: true })).toHaveCount(4);
  for (const artwork of await catalog.locator("img").all()) {
    await artwork.scrollIntoViewIfNeeded();
    await expect.poll(() => artwork.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  }
  await expect(catalog.getByRole("article", { name: "Islet" }).getByRole("link")).toHaveCount(0);
  const sources = catalog.getByRole("link");
  await expect(sources).toHaveCount(4);
  expect(await sources.evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual([
    "https://github.com/JRBarbacena/FlickSeats",
    "https://github.com/JRBarbacena/snips-and-pics",
    "https://github.com/JRBarbacena/kakuho-wallet",
    "https://github.com/clemken234/Hybrid-Transparency",
  ]);

  if (testInfo.project.name === "desktop") {
    await sources.first().focus();
    await page.keyboard.press("Tab");
    await expect(sources.nth(1)).toBeFocused();
  }
});

test("Home's Projects destination opens the selected projects", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "tablet", "Desktop fan and mobile rail cover the distinct link interactions.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const destinations = page.getByRole("region", { name: "Portfolio destinations" });
  await page.locator(".home-section--lanes").scrollIntoViewIfNeeded();
  const projectsLink = destinations.getByRole("link", { name: /^View Projects:/ });
  await expect(projectsLink).toHaveAttribute("href", "/projects");
  if (testInfo.project.name === "mobile") await projectsLink.tap();
  else {
    await projectsLink.focus();
    await page.keyboard.press("Enter");
  }
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByRole("heading", { level: 1, name: "Selected projects" })).toBeFocused();
});

for (const width of [320, 390]) {
  test(`Projects keeps footer controls clear of cards at ${width}px`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "This check uses the touch layout.");
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
    if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/projects");
    const catalog = page.getByRole("list", { name: "Project list" });
    const social = page.getByRole("navigation", { name: "Social links" });
    const launcher = page.getByRole("button", { name: "Open Zenith" });
    const widget = page.getByRole("complementary", { name: "Zenith portfolio assistant" });
    await expect(catalog).toBeVisible();
    await expect(social).toHaveCSS("position", "static");
    await expect(widget).toHaveCSS("position", "relative");

    for (const card of await catalog.getByRole("article").all()) {
      await card.getByRole("heading").scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      const cardBounds = await card.boundingBox();
      for (const control of [social, launcher]) {
        const bounds = await control.boundingBox();
        expect(bounds.y).toBeGreaterThanOrEqual(cardBounds.y + cardBounds.height);
      }
      for (const source of await card.getByRole("link").all()) {
        await source.tap({ trial: true });
      }
    }

    await expect(social.getByRole("link")).toHaveCount(4);
    for (const link of await social.getByRole("link").all()) {
      const bounds = await link.boundingBox();
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      await link.tap({ trial: true });
    }

    await launcher.scrollIntoViewIfNeeded();
    const launcherBounds = await launcher.boundingBox();
    expect(launcherBounds.width).toBeGreaterThanOrEqual(44);
    expect(launcherBounds.height).toBeGreaterThanOrEqual(44);
    await launcher.focus();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog", { name: "Ask about Reggie's work" });
    await expect(page.getByLabel("Ask about the portfolio")).toBeFocused();
    await expect(dialog).toHaveCSS("position", "fixed");
    const bounds = await dialog.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.y).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(page.viewportSize().height);
    const close = dialog.getByRole("button", { name: "Close portfolio assistant" });
    await close.focus();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.locator(":focus")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(launcher).toBeFocused();

    await launcher.tap();
    await expect(dialog).toBeVisible();
    await close.tap();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveClass(/chatbot-scroll-locked/);
  });
}
