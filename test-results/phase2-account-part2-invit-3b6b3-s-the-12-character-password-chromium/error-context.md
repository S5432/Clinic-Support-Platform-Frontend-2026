# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase2-account-part2.spec.ts >> invitation preview shows the invited role and acceptance sets the 12-character password
- Location: e2e\phase2-account-part2.spec.ts:46:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('new-doctor@example.test')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('new-doctor@example.test') with timeout 5000ms
  - waiting for getByText('new-doctor@example.test')

```

```yaml
- link "Skip to content":
  - /url: "#main"
- banner:
  - link "CareLingua home":
    - /url: /login
    - img "CareLingua"
    - text: CareLingua
  - text: Language
  - combobox "Language":
    - option "English" [selected]
    - option "Português (Brasil)"
    - option "Deutsch"
    - option "Nederlands"
    - option "Español"
  - 'button "Theme: system. Switch to light."'
- complementary "About CareLingua":
  - paragraph: CARE THAT SPEAKS YOUR LANGUAGE
  - heading "A clearer way to care, together." [level=2]
  - paragraph: Appointments, communication and clinic support — thoughtfully connected in one place.
  - list:
    - listitem:
      - img
      - text: Privacy-first access for every care team role.
    - listitem:
      - img
      - text: Designed for multilingual conversations.
    - listitem:
      - img
      - text: Keep appointments and next steps in view.
- main:
  - status "Checking invitation…"
  - paragraph: Checking invitation…
- contentinfo: © 2026 CareLingua
- region "Notifications"
```

# Test source

```ts
  1   | import { expect, test, type Page } from "@playwright/test";
  2   | 
  3   | const user = {
  4   |   id: "phase2-staff",
  5   |   email: "staff@example.test",
  6   |   full_name: "Sample Staff",
  7   |   roles: ["staff"],
  8   |   is_active: true,
  9   |   is_verified: true,
  10  |   preferred_language: "en",
  11  |   phone: "+1 555 010 1234",
  12  |   timezone: "Asia/Kolkata",
  13  |   marketing_opt_in: false,
  14  |   mfa_enabled: false,
  15  |   created_at: "2026-01-01T00:00:00Z",
  16  |   updated_at: "2026-01-01T00:00:00Z",
  17  | };
  18  | 
  19  | const tokenPair = {
  20  |   access_token: "phase2-account-access-token",
  21  |   refresh_token: "phase2-account-refresh-token",
  22  |   token_type: "bearer",
  23  |   expires_in: 900,
  24  | };
  25  | 
  26  | async function authenticate(page: Page, profile = user) {
  27  |   await page.addInitScript(() =>
  28  |     sessionStorage.setItem("sv.refresh", "phase2-existing-refresh-token"),
  29  |   );
  30  |   await page.route("**/api/v1/auth/refresh", (route) =>
  31  |     route.fulfill({
  32  |       status: 200,
  33  |       contentType: "application/json",
  34  |       body: JSON.stringify(tokenPair),
  35  |     }),
  36  |   );
  37  |   await page.route("**/api/v1/users/me", (route) =>
  38  |     route.fulfill({
  39  |       status: 200,
  40  |       contentType: "application/json",
  41  |       body: JSON.stringify(profile),
  42  |     }),
  43  |   );
  44  | }
  45  | 
  46  | test("invitation preview shows the invited role and acceptance sets the 12-character password", async ({
  47  |   page,
  48  | }) => {
  49  |   let acceptBody: Record<string, unknown> | null = null;
  50  |   await page.route("**/auth/invitations/preview**", (route) =>
  51  |     route.fulfill({
  52  |       status: 200,
  53  |       contentType: "application/json",
  54  |       body: JSON.stringify({
  55  |         email: "new-doctor@example.test",
  56  |         full_name: "New Doctor",
  57  |         role: "doctor",
  58  |         expires_at: "2027-01-02T00:00:00Z",
  59  |       }),
  60  |     }),
  61  |   );
  62  |   await page.route("**/auth/invitations/accept**", async (route) => {
  63  |     acceptBody = route.request().postDataJSON();
  64  |     await route.fulfill({
  65  |       status: 201,
  66  |       contentType: "application/json",
  67  |       body: JSON.stringify({
  68  |         message: "Your account is ready. Please log in.",
  69  |       }),
  70  |     });
  71  |   });
  72  |   await page.goto(
  73  |     "/accept-invitation?token=one-time-invitation-token-1234567890",
  74  |   );
> 75  |   await expect(page.getByText("new-doctor@example.test")).toBeVisible();
      |                                                           ^ Error: expect(locator).toBeVisible() failed
  76  |   await expect(
  77  |     page.getByText("You have been invited as doctor", { exact: true }),
  78  |   ).toBeVisible();
  79  |   await expect(page).toHaveURL(/\/accept-invitation$/);
  80  |   await page
  81  |     .getByLabel("New password", { exact: true })
  82  |     .fill("DoctorSecurePassword123!");
  83  |   await page
  84  |     .getByLabel("Confirm new password", { exact: true })
  85  |     .fill("DoctorSecurePassword123!");
  86  |   await page.getByRole("button", { name: "Accept invitation" }).click();
  87  |   await expect(page).toHaveURL(/\/login$/);
  88  |   expect(acceptBody).toMatchObject({
  89  |     token: "one-time-invitation-token-1234567890",
  90  |     password: "DoctorSecurePassword123!",
  91  |     full_name: "New Doctor",
  92  |   });
  93  | });
  94  | 
  95  | test("profile page loads and saves supported personal preferences", async ({
  96  |   page,
  97  | }) => {
  98  |   let patchBody: Record<string, unknown> | null = null;
  99  |   await authenticate(page);
  100 |   await page.route("**/api/v1/users/me", async (route) => {
  101 |     if (route.request().method() === "PATCH") {
  102 |       patchBody = route.request().postDataJSON();
  103 |       await route.fulfill({
  104 |         status: 200,
  105 |         contentType: "application/json",
  106 |         body: JSON.stringify({
  107 |           ...user,
  108 |           ...patchBody,
  109 |           updated_at: "2026-12-31T12:00:00Z",
  110 |         }),
  111 |       });
  112 |     } else {
  113 |       await route.fulfill({
  114 |         status: 200,
  115 |         contentType: "application/json",
  116 |         body: JSON.stringify(user),
  117 |       });
  118 |     }
  119 |   });
  120 |   await page.goto("/account");
  121 |   await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  122 |   await page
  123 |     .getByLabel("Full name", { exact: true })
  124 |     .fill("Sample Staff Updated");
  125 |   await page
  126 |     .getByLabel("Phone number", { exact: true })
  127 |     .fill("+1 555 010 9999");
  128 |   await page.getByRole("button", { name: "Save changes" }).click();
  129 |   await expect.poll(() => Boolean(patchBody)).toBe(true);
  130 |   expect(patchBody).toMatchObject({
  131 |     full_name: "Sample Staff Updated",
  132 |     phone: "+1 555 010 9999",
  133 |     preferred_language: "en",
  134 |     timezone: "Asia/Kolkata",
  135 |     marketing_opt_in: false,
  136 |   });
  137 | });
  138 | 
  139 | test("password change sends current and new passwords and refreshes this device session", async ({
  140 |   page,
  141 | }) => {
  142 |   let changeBody: Record<string, unknown> | null = null;
  143 |   await authenticate(page);
  144 |   await page.route("**/api/v1/auth/change-password", async (route) => {
  145 |     changeBody = route.request().postDataJSON();
  146 |     await route.fulfill({
  147 |       status: 200,
  148 |       contentType: "application/json",
  149 |       body: JSON.stringify(tokenPair),
  150 |     });
  151 |   });
  152 |   await page.route("**/api/v1/auth/sessions", (route) =>
  153 |     route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  154 |   );
  155 |   await page.goto("/account/security");
  156 |   await page
  157 |     .getByLabel("Current password", { exact: true })
  158 |     .fill("CurrentSecure123!");
  159 |   await page
  160 |     .getByLabel("New password", { exact: true })
  161 |     .fill("NewSecurePassword123!");
  162 |   await page
  163 |     .getByLabel("Confirm new password", { exact: true })
  164 |     .fill("NewSecurePassword123!");
  165 |   await page.getByRole("button", { name: "Update password" }).click();
  166 |   await expect.poll(() => Boolean(changeBody)).toBe(true);
  167 |   expect(changeBody).toEqual({
  168 |     current_password: "CurrentSecure123!",
  169 |     new_password: "NewSecurePassword123!",
  170 |   });
  171 | });
  172 | 
  173 | test("MFA can be enabled with an email code", async ({ page }) => {
  174 |   let enableBody: Record<string, unknown> | null = null;
  175 |   let confirmBody: Record<string, unknown> | null = null;
```