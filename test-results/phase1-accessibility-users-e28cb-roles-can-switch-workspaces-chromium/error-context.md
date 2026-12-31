# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase1-accessibility.spec.ts >> users with multiple roles can switch workspaces
- Location: e2e\phase1-accessibility.spec.ts:76:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Patient dashboard' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Patient dashboard' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Patient dashboard' })

```

```yaml
- link "Skip to content":
  - /url: "#main"
- complementary "Primary navigation":
  - link "CareLingua dashboard":
    - /url: /app
    - img "CareLingua"
    - text: CareLingua
  - button "Close navigation menu"
  - navigation "Patient navigation":
    - list:
      - listitem:
        - link "Dashboard":
          - /url: /app
      - listitem:
        - link "Book":
          - /url: /app/book
      - listitem:
        - link "Appointments":
          - /url: /app/appointments
      - listitem:
        - link "Support":
          - /url: /app/support
      - listitem:
        - link "Help":
          - /url: /app/help
      - listitem:
        - link "Notifications":
          - /url: /app/notifications
      - listitem:
        - link "Profile":
          - /url: /account
    - paragraph: Account
    - list:
      - listitem:
        - link "Security":
          - /url: /account/security
  - paragraph: Sample Patient
  - paragraph: patient@example.test
  - button "Sign out":
    - img
    - text: Sign out
- banner:
  - text: Patient
  - strong: Dashboard
  - text: Switch workspace
  - combobox "Switch workspace":
    - option "Patient workspace" [selected]
    - option "Doctor workspace"
  - button "Search ⌘ K" [disabled]:
    - img
    - text: Search ⌘ K
  - text: Language
  - combobox "Language":
    - option "English" [selected]
    - option "Português (Brasil)"
    - option "Deutsch"
    - option "Nederlands"
    - option "Español"
  - 'button "Theme: system. Switch to light."'
  - button "Notifications" [disabled]
  - button "SP Account menu"
- main:
  - status "Loading…"
- region "Notifications"
```

# Test source

```ts
  1  | import AxeBuilder from "@axe-core/playwright";
  2  | import { expect, test, type Page } from "@playwright/test";
  3  | 
  4  | async function signInAsPatient(page: Page, roles = ["patient"]) {
  5  |   await page.addInitScript(() => window.sessionStorage.setItem("sv.refresh", "phase1-e2e-refresh"));
  6  |   await page.route("**/api/v1/auth/refresh", async (route) => route.fulfill({
  7  |     status: 200,
  8  |     contentType: "application/json",
  9  |     body: JSON.stringify({ access_token: "phase1-e2e-access", refresh_token: "phase1-e2e-next", token_type: "bearer", expires_in: 900 }),
  10 |   }));
  11 |   await page.route("**/api/v1/users/me", async (route) => route.fulfill({
  12 |     status: 200,
  13 |     contentType: "application/json",
  14 |     body: JSON.stringify({ id: "e2e-patient", email: "patient@example.test", full_name: "Sample Patient", roles, is_verified: true, created_at: "2026-01-01T00:00:00Z" }),
  15 |   }));
  16 | }
  17 | 
  18 | test("authenticated app shell has no WCAG 2.1 AA accessibility violations", async ({ page }) => {
  19 |   await signInAsPatient(page);
  20 |   await page.setViewportSize({ width: 1440, height: 1000 });
  21 |   await page.goto("/app");
  22 |   await expect(page.getByRole("heading", { name: "Patient dashboard" })).toBeVisible();
  23 |   for (const theme of ["light", "dark"]) {
  24 |     await page.evaluate((value) => document.documentElement.setAttribute("data-theme", value), theme);
  25 |     const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  26 |     expect(results.violations, `${theme} theme`).toEqual([]);
  27 |   }
  28 | });
  29 | 
  30 | test("development component gallery has no WCAG 2.1 AA accessibility violations", async ({ page }) => {
  31 |   await page.setViewportSize({ width: 1440, height: 1100 });
  32 |   await page.goto("/dev/components");
  33 |   await expect(page.getByRole("heading", { name: "Design system gallery" })).toBeVisible();
  34 |   const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  35 |   expect(results.violations).toEqual([]);
  36 | });
  37 | 
  38 | test("role-aware app shell fits 360, 768 and 1440 px and supports long German labels", async ({ page }, testInfo) => {
  39 |   await signInAsPatient(page);
  40 |   for (const width of [360, 768, 1440]) {
  41 |     await page.setViewportSize({ width, height: 960 });
  42 |     await page.goto("/app");
  43 |     await expect(page.getByRole("heading", { name: "Patient dashboard" })).toBeVisible();
  44 |     await page.locator(".language-switcher select").selectOption("de");
  45 |     const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  46 |     expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
  47 |     await testInfo.attach(`phase1-app-${width}px-de`, { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
  48 |   }
  49 | });
  50 | 
  51 | test("mobile navigation opens, traps focus and closes with Escape", async ({ page }) => {
  52 |   await signInAsPatient(page);
  53 |   await page.setViewportSize({ width: 360, height: 800 });
  54 |   await page.goto("/app");
  55 |   const menu = page.getByRole("button", { name: "Open navigation menu" });
  56 |   await menu.click();
  57 |   await expect(page.locator("#app-sidebar")).toHaveAttribute("aria-modal", "true");
  58 |   await page.keyboard.press("Shift+Tab");
  59 |   await expect(page.getByRole("button", { name: "Sign out" })).toBeFocused();
  60 |   await page.keyboard.press("Tab");
  61 |   await expect(page.getByRole("link", { name: "CareLingua dashboard" })).toBeFocused();
  62 |   await page.keyboard.press("Escape");
  63 |   await expect(page.locator("#app-sidebar")).not.toHaveClass(/is-open/);
  64 |   await expect(menu).toBeFocused();
  65 | });
  66 | 
  67 | test("reduced motion preference is respected", async ({ page }) => {
  68 |   await signInAsPatient(page);
  69 |   await page.emulateMedia({ reducedMotion: "reduce" });
  70 |   await page.goto("/app");
  71 |   const transition = await page.locator(".nav-link").first().evaluate((element) => getComputedStyle(element).transitionDuration);
  72 |   expect(Number.parseFloat(transition)).toBeLessThanOrEqual(0.001);
  73 | });
  74 | 
  75 | 
  76 | test("users with multiple roles can switch workspaces", async ({ page }) => {
  77 |   await signInAsPatient(page, ["patient", "doctor"]);
  78 |   await page.goto("/doctor");
  79 |   await expect(page.getByRole("heading", { name: "Doctor dashboard" })).toBeVisible();
  80 |   const switcher = page.getByRole("combobox", { name: "Switch workspace" });
  81 |   await expect(switcher).toBeVisible();
  82 |   await switcher.selectOption("patient");
  83 |   await expect(page).toHaveURL(/\/app$/);
> 84 |   await expect(page.getByRole("heading", { name: "Patient dashboard" })).toBeVisible();
     |                                                                          ^ Error: expect(locator).toBeVisible() failed
  85 | });
  86 | 
```