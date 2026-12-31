# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase1-accessibility.spec.ts >> role-aware app shell fits 360, 768 and 1440 px and supports long German labels
- Location: e2e\phase1-accessibility.spec.ts:71:1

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
- banner:
  - button "Open navigation menu":
    - img
  - strong: Dashboard
  - text: Language
  - combobox "Language":
    - option "English" [selected]
    - option "Português (Brasil)"
    - option "Deutsch"
    - option "Nederlands"
    - option "Español"
  - 'button "Theme: system. Switch to light."'
  - button "SP Account menu"
- main:
  - status "Loading…"
- navigation "Primary navigation":
  - link "Dashboard":
    - /url: /app
    - img
    - text: Dashboard
  - link "Book":
    - /url: /app/book
    - img
    - text: Book
  - link "Appointments":
    - /url: /app/appointments
    - img
    - text: Appointments
  - link "Support":
    - /url: /app/support
    - img
    - text: Support
- region "Notifications"
```

# Test source

```ts
  1   | import AxeBuilder from "@axe-core/playwright";
  2   | import { expect, test, type Page } from "@playwright/test";
  3   | 
  4   | async function signInAsPatient(page: Page, roles = ["patient"]) {
  5   |   await page.addInitScript(() =>
  6   |     window.sessionStorage.setItem("sv.refresh", "phase1-e2e-refresh"),
  7   |   );
  8   |   await page.route("**/api/v1/auth/refresh", async (route) =>
  9   |     route.fulfill({
  10  |       status: 200,
  11  |       contentType: "application/json",
  12  |       body: JSON.stringify({
  13  |         access_token: "phase1-e2e-access",
  14  |         refresh_token: "phase1-e2e-next",
  15  |         token_type: "bearer",
  16  |         expires_in: 900,
  17  |       }),
  18  |     }),
  19  |   );
  20  |   await page.route("**/api/v1/users/me", async (route) =>
  21  |     route.fulfill({
  22  |       status: 200,
  23  |       contentType: "application/json",
  24  |       body: JSON.stringify({
  25  |         id: "e2e-patient",
  26  |         email: "patient@example.test",
  27  |         full_name: "Sample Patient",
  28  |         roles,
  29  |         is_verified: true,
  30  |         created_at: "2026-01-01T00:00:00Z",
  31  |       }),
  32  |     }),
  33  |   );
  34  | }
  35  | 
  36  | test("authenticated app shell has no WCAG 2.1 AA accessibility violations", async ({
  37  |   page,
  38  | }) => {
  39  |   await signInAsPatient(page);
  40  |   await page.setViewportSize({ width: 1440, height: 1000 });
  41  |   await page.goto("/app");
  42  |   await expect(
  43  |     page.getByRole("heading", { name: "Patient dashboard" }),
  44  |   ).toBeVisible();
  45  |   for (const theme of ["light", "dark"]) {
  46  |     await page.evaluate(
  47  |       (value) => document.documentElement.setAttribute("data-theme", value),
  48  |       theme,
  49  |     );
  50  |     const results = await new AxeBuilder({ page })
  51  |       .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
  52  |       .analyze();
  53  |     expect(results.violations, `${theme} theme`).toEqual([]);
  54  |   }
  55  | });
  56  | 
  57  | test("development component gallery has no WCAG 2.1 AA accessibility violations", async ({
  58  |   page,
  59  | }) => {
  60  |   await page.setViewportSize({ width: 1440, height: 1100 });
  61  |   await page.goto("/dev/components");
  62  |   await expect(
  63  |     page.getByRole("heading", { name: "Design system gallery" }),
  64  |   ).toBeVisible();
  65  |   const results = await new AxeBuilder({ page })
  66  |     .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
  67  |     .analyze();
  68  |   expect(results.violations).toEqual([]);
  69  | });
  70  | 
  71  | test("role-aware app shell fits 360, 768 and 1440 px and supports long German labels", async ({
  72  |   page,
  73  | }, testInfo) => {
  74  |   await signInAsPatient(page);
  75  |   for (const width of [360, 768, 1440]) {
  76  |     await page.setViewportSize({ width, height: 960 });
  77  |     await page.goto("/app");
  78  |     await expect(
  79  |       page.getByRole("heading", { name: "Patient dashboard" }),
> 80  |     ).toBeVisible();
      |       ^ Error: expect(locator).toBeVisible() failed
  81  |     await page.locator(".language-switcher select").selectOption("de");
  82  |     const dimensions = await page.evaluate(() => ({
  83  |       scroll: document.documentElement.scrollWidth,
  84  |       client: document.documentElement.clientWidth,
  85  |     }));
  86  |     expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
  87  |     await testInfo.attach(`phase1-app-${width}px-de`, {
  88  |       body: await page.screenshot({ fullPage: true }),
  89  |       contentType: "image/png",
  90  |     });
  91  |   }
  92  | });
  93  | 
  94  | test("mobile navigation opens, traps focus and closes with Escape", async ({
  95  |   page,
  96  | }) => {
  97  |   await signInAsPatient(page);
  98  |   await page.setViewportSize({ width: 360, height: 800 });
  99  |   await page.goto("/app");
  100 |   const menu = page.getByRole("button", { name: "Open navigation menu" });
  101 |   await menu.click();
  102 |   await expect(page.locator("#app-sidebar")).toHaveAttribute(
  103 |     "aria-modal",
  104 |     "true",
  105 |   );
  106 |   await page.keyboard.press("Shift+Tab");
  107 |   await expect(page.getByRole("button", { name: "Sign out" })).toBeFocused();
  108 |   await page.keyboard.press("Tab");
  109 |   await expect(
  110 |     page.getByRole("link", { name: "CareLingua dashboard" }),
  111 |   ).toBeFocused();
  112 |   await page.keyboard.press("Escape");
  113 |   await expect(page.locator("#app-sidebar")).not.toHaveClass(/is-open/);
  114 |   await expect(menu).toBeFocused();
  115 | });
  116 | 
  117 | test("reduced motion preference is respected", async ({ page }) => {
  118 |   await signInAsPatient(page);
  119 |   await page.emulateMedia({ reducedMotion: "reduce" });
  120 |   await page.goto("/app");
  121 |   const transition = await page
  122 |     .locator(".nav-link")
  123 |     .first()
  124 |     .evaluate((element) => getComputedStyle(element).transitionDuration);
  125 |   expect(Number.parseFloat(transition)).toBeLessThanOrEqual(0.001);
  126 | });
  127 | 
  128 | test("users with multiple roles can switch workspaces", async ({ page }) => {
  129 |   await signInAsPatient(page, ["patient", "doctor"]);
  130 |   await page.goto("/doctor");
  131 |   await expect(
  132 |     page.getByRole("heading", { name: "Doctor dashboard" }),
  133 |   ).toBeVisible();
  134 |   const switcher = page.getByRole("combobox", { name: "Switch workspace" });
  135 |   await expect(switcher).toBeVisible();
  136 |   await switcher.selectOption("patient");
  137 |   await expect(page).toHaveURL(/\/app$/);
  138 |   await expect(
  139 |     page.getByRole("heading", { name: "Patient dashboard" }),
  140 |   ).toBeVisible();
  141 | });
  142 | 
```