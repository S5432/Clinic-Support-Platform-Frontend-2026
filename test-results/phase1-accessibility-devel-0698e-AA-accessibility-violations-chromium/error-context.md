# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase1-accessibility.spec.ts >> development component gallery has no WCAG 2.1 AA accessibility violations
- Location: e2e\phase1-accessibility.spec.ts:30:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Design system gallery' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Design system gallery' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Design system gallery' })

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
  - button "Search (coming soon)" [disabled]:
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
  - button "Account menu"
- main:
  - status "Loading"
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
  31 |   await signInAsPatient(page);
  32 |   await page.setViewportSize({ width: 1440, height: 1100 });
  33 |   await page.goto("/dev/components");
> 34 |   await expect(page.getByRole("heading", { name: "Design system gallery" })).toBeVisible();
     |                                                                              ^ Error: expect(locator).toBeVisible() failed
  35 |   const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  36 |   expect(results.violations).toEqual([]);
  37 | });
  38 | 
  39 | test("role-aware app shell fits 360, 768 and 1440 px and supports long German labels", async ({ page }, testInfo) => {
  40 |   await signInAsPatient(page);
  41 |   for (const width of [360, 768, 1440]) {
  42 |     await page.setViewportSize({ width, height: 960 });
  43 |     await page.goto("/app");
  44 |     await expect(page.getByRole("heading", { name: "Patient dashboard" })).toBeVisible();
  45 |     await page.locator(".language-switcher select").selectOption("de");
  46 |     const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  47 |     expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
  48 |     await testInfo.attach(`phase1-app-${width}px-de`, { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
  49 |   }
  50 | });
  51 | 
  52 | test("mobile navigation opens, traps focus and closes with Escape", async ({ page }) => {
  53 |   await signInAsPatient(page);
  54 |   await page.setViewportSize({ width: 360, height: 800 });
  55 |   await page.goto("/app");
  56 |   const menu = page.getByRole("button", { name: "Open navigation menu" });
  57 |   await menu.click();
  58 |   await expect(page.locator("#app-sidebar")).toHaveAttribute("aria-modal", "true");
  59 |   await page.keyboard.press("Shift+Tab");
  60 |   await expect(page.getByRole("button", { name: "Sign out" })).toBeFocused();
  61 |   await page.keyboard.press("Tab");
  62 |   await expect(page.getByRole("link", { name: "CareLingua dashboard" })).toBeFocused();
  63 |   await page.keyboard.press("Escape");
  64 |   await expect(page.locator("#app-sidebar")).not.toHaveClass(/is-open/);
  65 |   await expect(menu).toBeFocused();
  66 | });
  67 | 
  68 | test("reduced motion preference is respected", async ({ page }) => {
  69 |   await signInAsPatient(page);
  70 |   await page.emulateMedia({ reducedMotion: "reduce" });
  71 |   await page.goto("/app");
  72 |   const transition = await page.locator(".nav-link").first().evaluate((element) => getComputedStyle(element).transitionDuration);
  73 |   expect(Number.parseFloat(transition)).toBeLessThanOrEqual(0.001);
  74 | });
  75 | 
  76 | 
  77 | test("users with multiple roles can switch workspaces", async ({ page }) => {
  78 |   await signInAsPatient(page, ["patient", "doctor"]);
  79 |   await page.goto("/doctor");
  80 |   await expect(page.getByRole("heading", { name: "Doctor dashboard" })).toBeVisible();
  81 |   const switcher = page.getByRole("combobox", { name: "Switch workspace" });
  82 |   await expect(switcher).toBeVisible();
  83 |   await switcher.selectOption("patient");
  84 |   await expect(page).toHaveURL(/\/app$/);
  85 |   await expect(page.getByRole("heading", { name: "Patient dashboard" })).toBeVisible();
  86 | });
  87 | 
```