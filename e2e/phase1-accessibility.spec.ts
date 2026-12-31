import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function signInAsPatient(page: Page, roles = ["patient"]) {
  await page.addInitScript(() =>
    window.sessionStorage.setItem("sv.refresh", "phase1-e2e-refresh"),
  );
  await page.route("**/api/v1/auth/refresh", async (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        access_token: "phase1-e2e-access",
        refresh_token: "phase1-e2e-next",
        token_type: "bearer",
        expires_in: 900,
      }),
    }),
  );
  await page.route("**/api/v1/users/me", async (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "e2e-patient",
        email: "patient@example.test",
        full_name: "Sample Patient",
        roles,
        is_verified: true,
        created_at: "2026-01-01T00:00:00Z",
      }),
    }),
  );
}

test("authenticated app shell has no WCAG 2.1 AA accessibility violations", async ({
  page,
}) => {
  await signInAsPatient(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/app");
  await expect(
    page.getByRole("heading", { name: "Patient dashboard" }),
  ).toBeVisible();
  for (const theme of ["light", "dark"]) {
    await page.evaluate(
      (value) => document.documentElement.setAttribute("data-theme", value),
      theme,
    );
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations, `${theme} theme`).toEqual([]);
  }
});

test("development component gallery has no WCAG 2.1 AA accessibility violations", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto("/dev/components");
  await expect(
    page.getByRole("heading", { name: "Design system gallery" }),
  ).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("role-aware app shell fits 360, 768 and 1440 px and supports long German labels", async ({
  page,
}, testInfo) => {
  await signInAsPatient(page);
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto("/app");
    await expect(
      page.getByRole("heading", { name: "Patient dashboard" }),
    ).toBeVisible();
    await page.locator(".language-switcher select").selectOption("de");
    const dimensions = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
    await testInfo.attach(`phase1-app-${width}px-de`, {
      body: await page.screenshot({ fullPage: true }),
      contentType: "image/png",
    });
  }
});

test("mobile navigation opens, traps focus and closes with Escape", async ({
  page,
}) => {
  await signInAsPatient(page);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/app");
  const menu = page.getByRole("button", { name: "Open navigation menu" });
  await menu.click();
  await expect(page.locator("#app-sidebar")).toHaveAttribute(
    "aria-modal",
    "true",
  );
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Sign out" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "CareLingua dashboard" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#app-sidebar")).not.toHaveClass(/is-open/);
  await expect(menu).toBeFocused();
});

test("reduced motion preference is respected", async ({ page }) => {
  await signInAsPatient(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/app");
  const transition = await page
    .locator(".nav-link")
    .first()
    .evaluate((element) => getComputedStyle(element).transitionDuration);
  expect(Number.parseFloat(transition)).toBeLessThanOrEqual(0.001);
});

test("users with multiple roles can switch workspaces", async ({ page }) => {
  await signInAsPatient(page, ["patient", "doctor"]);
  await page.goto("/doctor");
  await expect(
    page.getByRole("heading", { name: "Doctor dashboard" }),
  ).toBeVisible();
  const switcher = page.getByRole("combobox", { name: "Switch workspace" });
  await expect(switcher).toBeVisible();
  await switcher.selectOption("patient");
  await expect(page).toHaveURL(/\/app$/);
  await expect(
    page.getByRole("heading", { name: "Patient dashboard" }),
  ).toBeVisible();
});
