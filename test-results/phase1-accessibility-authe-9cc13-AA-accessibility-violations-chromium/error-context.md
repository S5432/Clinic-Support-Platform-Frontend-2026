# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase1-accessibility.spec.ts >> authenticated app shell has no WCAG 2.1 AA accessibility violations
- Location: e2e\phase1-accessibility.spec.ts:18:1

# Error details

```
Error: light theme

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 60

- Array []
+ Array [
+   Object {
+     "description": "Ensure that elements labelled through their content must have their visible text as part of their accessible name",
+     "help": "Elements must have their visible text as part of their accessible name",
+     "helpUrl": "https://dequeuniversity.com/rules/axe/4.14/label-content-name-mismatch?application=playwright",
+     "id": "label-content-name-mismatch",
+     "impact": "serious",
+     "nodes": Array [
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": null,
+             "id": "label-content-name-mismatch",
+             "impact": "serious",
+             "message": "Text inside the element is not included in the accessible name",
+             "relatedNodes": Array [],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Text inside the element is not included in the accessible name",
+         "html": "<button type=\"button\" class=\"topbar__search\" aria-label=\"Search (coming soon)\" disabled=\"\">",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           ".topbar__search",
+         ],
+       },
+       Object {
+         "all": Array [],
+         "any": Array [
+           Object {
+             "data": null,
+             "id": "label-content-name-mismatch",
+             "impact": "serious",
+             "message": "Text inside the element is not included in the accessible name",
+             "relatedNodes": Array [],
+           },
+         ],
+         "failureSummary": "Fix any of the following:
+   Text inside the element is not included in the accessible name",
+         "html": "<button type=\"button\" class=\"topbar__user\" aria-haspopup=\"menu\" aria-expanded=\"false\" aria-label=\"Account menu\"><span class=\"avatar\" aria-hidden=\"true\" style=\"width: 34px; height: 34px; font-size: 13px;\">SP</span></button>",
+         "impact": "serious",
+         "none": Array [],
+         "target": Array [
+           ".topbar__user",
+         ],
+       },
+     ],
+     "tags": Array [
+       "cat.semantics",
+       "wcag21a",
+       "wcag253",
+       "EN-301-549",
+       "EN-9.2.5.3",
+       "RGAAv4",
+       "RGAA-6.1.5",
+     ],
+   },
+ ]
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e3]:
    - link "Skip to content" [ref=e4] [cursor=pointer]:
      - /url: "#main"
    - complementary "Primary navigation" [ref=e5]:
      - generic [ref=e6]:
        - link "CareLingua dashboard" [ref=e7] [cursor=pointer]:
          - /url: ""
          - generic [ref=e8]:
            - img "CareLingua" [ref=e9]
            - generic [ref=e15]: CareLingua
        - button "Close navigation menu" [ref=e16] [cursor=pointer]
      - navigation "Patient navigation" [ref=e20]:
        - list [ref=e21]:
          - listitem [ref=e22]:
            - link "Dashboard" [ref=e23] [cursor=pointer]:
              - /url: ""
          - listitem [ref=e30]:
            - link "Book" [ref=e31] [cursor=pointer]:
              - /url: /app/book
          - listitem [ref=e35]:
            - link "Appointments" [ref=e36] [cursor=pointer]:
              - /url: /app/appointments
          - listitem [ref=e41]:
            - link "Support" [ref=e42] [cursor=pointer]:
              - /url: /app/support
          - listitem [ref=e51]:
            - link "Help" [ref=e52] [cursor=pointer]:
              - /url: /app/help
          - listitem [ref=e57]:
            - link "Notifications" [ref=e58] [cursor=pointer]:
              - /url: /app/notifications
          - listitem [ref=e63]:
            - link "Profile" [ref=e64] [cursor=pointer]:
              - /url: /account
        - paragraph [ref=e69]: Account
        - list [ref=e70]:
          - listitem [ref=e71]:
            - link "Security" [ref=e72] [cursor=pointer]:
              - /url: /account/security
      - generic [ref=e77]:
        - generic [ref=e78]:
          - generic [aria-hidden] [ref=e79]: SP
          - generic [ref=e80]:
            - paragraph [ref=e81]: Sample Patient
            - paragraph [ref=e82]: patient@example.test
        - button "Sign out" [ref=e83] [cursor=pointer]
    - generic [ref=e88]:
      - banner [ref=e89]:
        - generic [ref=e90]:
          - generic [ref=e91]: Patient
          - strong [ref=e92]: Dashboard
        - button "Search (coming soon)" [disabled] [ref=e93]:
          - generic [ref=e97]: Search
          - generic [ref=e98]: ⌘ K
        - generic [ref=e99]:
          - generic [ref=e104]: Language
          - combobox "Language" [ref=e105]:
            - option "English" [selected]
            - option "Português (Brasil)"
            - option "Deutsch"
            - option "Nederlands"
            - option "Español"
        - 'button "Theme: system. Switch to light." [ref=e106] [cursor=pointer]'
        - button "Notifications" [disabled] [ref=e110]
        - button "Account menu" [ref=e115] [cursor=pointer]:
          - generic [aria-hidden] [ref=e116]: SP
      - main [active] [ref=e117]:
        - generic [ref=e118]:
          - generic [ref=e120]:
            - paragraph [ref=e121]: CARELINGUA / PATIENT
            - heading "Patient dashboard" [level=1] [ref=e122]
            - paragraph [ref=e123]: Your clinic workspace, designed to keep the day clear and organized.
          - region "Your upcoming visits" [ref=e124]:
            - generic [ref=e125]:
              - generic [ref=e126]:
                - paragraph [ref=e127]: TODAY
                - heading "Your upcoming visits" [level=2] [ref=e128]
              - generic [ref=e129]: Thursday, Dec 31
            - generic [ref=e130]:
              - img "Current time 07:30 PM" [ref=e133]:
                - generic [ref=e134]: NOW
              - generic [ref=e135]:
                - generic [ref=e136]: 08:00
                - generic [ref=e137]: 10:00
                - generic [ref=e138]: 12:00
                - generic [ref=e139]: 14:00
                - generic [ref=e140]: 16:00
                - generic [ref=e141]: 18:00
            - paragraph [ref=e142]: Your schedule and appointments will appear here.
          - generic [ref=e143]:
            - generic [ref=e144]:
              - generic [ref=e145]:
                - heading "Overview" [level=2] [ref=e146]
                - generic [ref=e147]: Workspace ready
              - generic [ref=e148]:
                - heading "Your workspace is ready" [level=3] [ref=e152]
                - paragraph [ref=e153]: Live appointments, requests and clinic information will appear here as the next feature phases are connected.
            - generic [ref=e154]:
              - heading "Quick note" [level=2] [ref=e155]
              - paragraph [ref=e156]: This is the Phase 1 application shell. No appointment, patient or clinical records are being simulated.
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
> 26 |     expect(results.violations, `${theme} theme`).toEqual([]);
     |                                                  ^ Error: light theme
  27 |   }
  28 | });
  29 | 
  30 | test("development component gallery has no WCAG 2.1 AA accessibility violations", async ({ page }) => {
  31 |   await signInAsPatient(page);
  32 |   await page.setViewportSize({ width: 1440, height: 1100 });
  33 |   await page.goto("/dev/components");
  34 |   await expect(page.getByRole("heading", { name: "Design system gallery" })).toBeVisible();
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