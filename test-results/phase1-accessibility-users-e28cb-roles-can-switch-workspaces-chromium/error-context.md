# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase1-accessibility.spec.ts >> users with multiple roles can switch workspaces
- Location: e2e\phase1-accessibility.spec.ts:128:1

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
  - heading "Patient dashboard" [level=1]
  - paragraph: Your appointments and clinic care at a glance.
  - region "Patient appointment summary": — Total appointments — Upcoming visits
  - link "Book an appointment":
    - /url: /app/book
  - link "View appointments":
    - /url: /app/appointments
  - heading "Your account" [level=2]
  - term: Email
  - definition: patient@example.test Verified
  - term: Roles
  - definition: patient doctor
  - term: Member since
  - definition: Jan 1, 2026
  - link "Edit profile":
    - /url: /account
  - link "Change password":
    - /url: /account/security
  - heading "Keep your account safe" [level=2]
  - paragraph: A few things worth knowing.
  - list:
    - listitem: Use a password you don’t use anywhere else.
    - listitem: Signed in on a shared device? End all sessions from the Security page.
- region "Notifications"
```

# Test source

```ts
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
  80  |     ).toBeVisible();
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
> 140 |   ).toBeVisible();
      |     ^ Error: expect(locator).toBeVisible() failed
  141 | });
  142 | 
```