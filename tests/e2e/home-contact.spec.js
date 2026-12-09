import { expect, test } from "@playwright/test";

test("Home contact validates, preserves retries, and requires an inbox acknowledgement", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "The request sequence only needs one browser viewport.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const payloads = [];
  let releaseSuccess;
  const waitForSuccess = new Promise((resolve) => { releaseSuccess = resolve; });
  await page.route("**/api/contact", async (route) => {
    expect(route.request().method()).toBe("POST");
    payloads.push(route.request().postDataJSON());
    if (payloads.length === 1) return route.fulfill({ status: 200, contentType: "text/html", body: "<html></html>" });
    if (payloads.length === 2) return route.fulfill({ status: 429, json: { message: "Rate limited." } });
    if (payloads.length === 3) return route.abort("failed");
    await waitForSuccess;
    await route.fulfill({ status: 201, json: { ok: true } });
  });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Send a message" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Send me a message" });
  const form = page.getByRole("form", { name: "Send me a message" });
  const submit = form.getByRole("button", { name: "Send message" });
  const name = form.getByLabel("Name", { exact: true });
  const email = form.getByLabel("Email", { exact: true });
  const message = form.getByLabel("Message", { exact: true });
  const consent = form.getByRole("checkbox");
  const status = form.getByRole("status");

  await submit.click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription(/at least 2/);
  await expect(email).toHaveAccessibleDescription(/valid email/);
  await expect(message).toHaveAccessibleDescription(/at least 10/);
  await expect(consent).toHaveAccessibleDescription(/may use your details/);
  expect(payloads).toHaveLength(0);

  await name.fill("Synthetic Visitor");
  await email.fill("VISITOR@example.test");
  await message.fill("This is a synthetic browser test inquiry.");
  await consent.check();

  await submit.click();
  await expect(status).toHaveText(/unavailable here/);
  await expect(message).toHaveValue("This is a synthetic browser test inquiry.");
  await submit.click();
  await expect(status).toHaveText(/Wait a few minutes/);
  await submit.click();
  await expect(status).toHaveText(/Check your connection/);
  await expect(message).toHaveValue("This is a synthetic browser test inquiry.");
  await submit.focus();
  await page.keyboard.press("Enter");
  await expect(status).toHaveText("Sending your message…");
  await expect(form.getByRole("button", { name: "Sending…" })).toBeFocused();
  await expect(form.getByRole("button", { name: "Sending…" })).toHaveAttribute("aria-disabled", "true");
  await expect.poll(() => payloads.length).toBe(4);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.press("Enter");
  await expect(dialog).toBeVisible();
  await expect(status).toHaveText("Sending your message…");
  await expect(message).toHaveValue("This is a synthetic browser test inquiry.");
  await expect(form.getByRole("button", { name: "Sending…" })).toHaveAttribute("aria-disabled", "true");
  await form.evaluate((node) => node.requestSubmit());
  releaseSuccess();

  await expect(status).toHaveText(/Message sent/);
  await expect(dialog).toBeVisible();
  await expect(name).toHaveValue("");
  await expect(email).toHaveValue("");
  await expect(message).toHaveValue("");
  await expect(consent).not.toBeChecked();
  expect(payloads).toHaveLength(4);
  expect(payloads[0]).toEqual({
    name: "Synthetic Visitor",
    email: "visitor@example.test",
    message: "This is a synthetic browser test inquiry.",
    consent: true,
    topic: "General inquiry",
    website: "",
    submissionId: expect.stringMatching(/^[a-f0-9-]{36}$/i),
  });
  for (const payload of payloads) expect(payload).toEqual(payloads[0]);
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 320, height: 568 }, { width: 390, height: 844 }]) {
  test("Home contact invitation and dialog fit at " + viewport.width + "px", async ({ page }, testInfo) => {
    const mobile = viewport.width < 700;
    test.skip(testInfo.project.name !== (mobile ? "mobile" : "desktop"), "Use the matching pointer type.");
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".site-footer__cta h2")).toHaveText("Let's talk");
    await expect(page.locator(".home-section--lanes")).toBeAttached();
    const trigger = page.getByRole("button", { name: "Send a message" });
    const dialog = page.getByRole("dialog", { name: "Send me a message" });
    const form = dialog.getByRole("form", { name: "Send me a message" });
    await expect(page.getByRole("heading", { name: "Got a project, a question, or just want to say hi?" })).toBeVisible();
    await expect(dialog).toBeHidden();
    await trigger.scrollIntoViewIfNeeded();
    const [columns, status, carouselPrecedesFooter] = await page.locator(".contact-panel").evaluate((panel) => [
      getComputedStyle(panel).gridTemplateColumns.split(" ").length,
      panel.querySelector(".contact-panel__status").textContent,
      Boolean(document.querySelector(".home-section--lanes").compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING),
    ]);
    expect(columns).toBe(mobile ? 1 : 2);
    expect(carouselPrecedesFooter).toBe(true);
    expect(status).toContain("San Mateo, Rizal");
    expect(status).toContain("GMT+8 · Manila");
    expect(status).toContain("Open to");
    await expect(page.locator(".home-contact-invitation").getByRole("button")).toHaveCount(1);
    const triggerBounds = await trigger.boundingBox();
    expect(triggerBounds.height).toBeGreaterThanOrEqual(44);

    if (mobile) await trigger.tap();
    else {
      await trigger.focus();
      await page.keyboard.press("Enter");
    }
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((element) => element.matches(":modal"))).toBe(true);
    await expect(dialog).not.toHaveCSS("box-shadow", "none");
    const heading = dialog.getByRole("heading", { name: "Send me a message" });
    const close = dialog.getByRole("button", { name: "Close contact form" });
    const fallback = form.getByRole("link", { name: "Email me directly" });
    const message = form.getByLabel("Message", { exact: true });
    await expect(heading).toBeFocused();
    await trigger.evaluate((element) => element.focus());
    await expect(heading).toBeFocused(); // The background is inert.
    await expect(form.getByRole("link", { name: "Privacy notice" })).toHaveAttribute("href", "/privacy");
    await expect(fallback).toHaveAttribute("href", "mailto:iggybarbacena@gmail.com");
    await expect(form.locator("[name=website]")).toBeHidden();
    await page.keyboard.press("Shift+Tab");
    await expect(fallback).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(close).toBeFocused();
    if (mobile) {
      await message.tap();
      await expect(message).toBeFocused();
    }
    await message.fill("A draft to keep on this page.");
    if (mobile) {
      await page.setViewportSize({ width: viewport.width, height: 350 });
      await expect.poll(() => dialog.locator(".home-contact-dialog__body").evaluate((body) => body.scrollHeight > body.clientHeight)).toBe(true);
      await fallback.scrollIntoViewIfNeeded();
      const bounds = await dialog.boundingBox();
      expect(bounds.y).toBeGreaterThanOrEqual(0);
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(351);
      await expect(close).toBeInViewport();
      await form.getByRole("button", { name: "Send message" }).tap({ trial: true });
      await fallback.tap({ trial: true });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await close.tap();
      await page.setViewportSize(viewport);
    } else {
      await close.click();
    }
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(message).toHaveValue("A draft to keep on this page.");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    if (!mobile) {
      await page.goto("/projects");
      await expect(page.getByRole("heading", { name: "Selected projects" })).toBeVisible();
      await expect(page.locator(".home-contact-dialog")).toHaveCount(0);
    }
  });
}
