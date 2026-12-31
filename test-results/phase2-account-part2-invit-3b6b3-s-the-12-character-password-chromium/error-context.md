# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase2-account-part2.spec.ts >> invitation preview shows the invited role and acceptance sets the 12-character password
- Location: e2e\phase2-account-part2.spec.ts:36:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/doctor/)
Expected: visible
Error: strict mode violation: getByText(/doctor/) resolved to 2 elements:
    1) <p class="alert__title">You have been invited as doctor</p> aka getByText('You have been invited as')
    2) <dd>new-doctor@example.test</dd> aka getByText('new-doctor@example.test')

Call log:
  - Expect "toBeVisible" getByText(/doctor/) with timeout 5000ms
  - waiting for getByText(/doctor/)

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - link "Skip to content" [ref=e4] [cursor=pointer]:
      - /url: "#main"
    - banner [ref=e5]:
      - link "CareLingua home" [ref=e6] [cursor=pointer]:
        - /url: /login
        - generic [ref=e7]:
          - img "CareLingua" [ref=e8]
          - generic [ref=e14]: CareLingua
      - generic [ref=e15]:
        - generic [ref=e16]:
          - generic [ref=e21]: Language
          - combobox "Language" [ref=e22]:
            - option "English" [selected]
            - option "Português (Brasil)"
            - option "Deutsch"
            - option "Nederlands"
            - option "Español"
        - 'button "Theme: system. Switch to light." [ref=e23] [cursor=pointer]'
    - generic [ref=e27]:
      - complementary "About CareLingua" [ref=e28]:
        - paragraph [ref=e31]: CARE THAT SPEAKS YOUR LANGUAGE
        - heading "A clearer way to care, together." [level=2] [ref=e32]
        - paragraph [ref=e33]: Appointments, communication and clinic support — thoughtfully connected in one place.
        - list [ref=e34]:
          - listitem [ref=e35]:
            - generic [ref=e39]: Privacy-first access for every care team role.
          - listitem [ref=e40]:
            - generic [ref=e45]: Designed for multilingual conversations.
          - listitem [ref=e46]:
            - generic [ref=e50]: Keep appointments and next steps in view.
      - main [ref=e51]:
        - generic [ref=e52]:
          - generic [ref=e53]:
            - heading "Accept your invitation" [level=1] [ref=e58]
            - paragraph [ref=e59]: Review the invitation details and create a secure password for your account.
          - status [ref=e60]:
            - generic [ref=e64]:
              - paragraph [ref=e65]: You have been invited as doctor
              - generic [ref=e67]:
                - generic [ref=e68]:
                  - term [ref=e69]: Email
                  - definition [ref=e70]: new-doctor@example.test
                - generic [ref=e71]:
                  - term [ref=e72]: Full name
                  - definition [ref=e73]: New Doctor
                - generic [ref=e74]:
                  - term [ref=e75]: Invitation expires
                  - definition [ref=e76]: 1/2/2027, 5:30:00 AM
          - generic [ref=e77]:
            - generic [ref=e78]:
              - generic [ref=e79]: Full name
              - textbox "Full name" [ref=e81]: New Doctor
            - generic [ref=e83]:
              - generic [ref=e84]: New password
              - generic [ref=e85]:
                - textbox "New password" [ref=e86]
                - button "Show password" [ref=e87] [cursor=pointer]
              - paragraph [ref=e91]: Use 12–128 characters for staff accounts.
            - generic [ref=e92]:
              - generic [ref=e93]: Confirm new password
              - generic [ref=e94]:
                - textbox "Confirm new password" [ref=e95]
                - button "Show password" [ref=e96] [cursor=pointer]
            - button "Accept invitation" [disabled] [ref=e100]
    - contentinfo [ref=e102]: © 2026 CareLingua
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
  27  |   await page.addInitScript(() => sessionStorage.setItem("sv.refresh", "phase2-existing-refresh-token"));
  28  |   await page.route("**/api/v1/auth/refresh", (route) => route.fulfill({
  29  |     status: 200, contentType: "application/json", body: JSON.stringify(tokenPair),
  30  |   }));
  31  |   await page.route("**/api/v1/users/me", (route) => route.fulfill({
  32  |     status: 200, contentType: "application/json", body: JSON.stringify(profile),
  33  |   }));
  34  | }
  35  | 
  36  | test("invitation preview shows the invited role and acceptance sets the 12-character password", async ({ page }) => {
  37  |   let acceptBody: Record<string, unknown> | null = null;
  38  |   await page.route("**/auth/invitations/preview**", (route) => route.fulfill({
  39  |     status: 200, contentType: "application/json", body: JSON.stringify({
  40  |       email: "new-doctor@example.test", full_name: "New Doctor", role: "doctor", expires_at: "2027-01-02T00:00:00Z",
  41  |     }),
  42  |   }));
  43  |   await page.route("**/auth/invitations/accept**", async (route) => {
  44  |     acceptBody = route.request().postDataJSON();
  45  |     await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ message: "Your account is ready. Please log in." }) });
  46  |   });
  47  |   await page.goto("/accept-invitation?token=one-time-invitation-token-1234567890");
  48  |   await expect(page.getByText("new-doctor@example.test")).toBeVisible();
> 49  |   await expect(page.getByText(/doctor/)).toBeVisible();
      |                                          ^ Error: expect(locator).toBeVisible() failed
  50  |   await expect(page).toHaveURL(/\/accept-invitation$/);
  51  |   await page.getByLabel("New password", { exact: true }).fill("DoctorSecurePassword123!");
  52  |   await page.getByLabel("Confirm new password", { exact: true }).fill("DoctorSecurePassword123!");
  53  |   await page.getByRole("button", { name: "Accept invitation" }).click();
  54  |   await expect(page).toHaveURL(/\/login$/);
  55  |   expect(acceptBody).toMatchObject({ token: "one-time-invitation-token-1234567890", password: "DoctorSecurePassword123!", full_name: "New Doctor" });
  56  | });
  57  | 
  58  | test("profile page loads and saves supported personal preferences", async ({ page }) => {
  59  |   let patchBody: Record<string, unknown> | null = null;
  60  |   await authenticate(page);
  61  |   await page.route("**/api/v1/users/me", async (route) => {
  62  |     if (route.request().method() === "PATCH") {
  63  |       patchBody = route.request().postDataJSON();
  64  |       await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ...user, ...patchBody, updated_at: "2026-12-31T12:00:00Z" }) });
  65  |     } else {
  66  |       await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(user) });
  67  |     }
  68  |   });
  69  |   await page.goto("/account");
  70  |   await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  71  |   await page.getByLabel("Full name", { exact: true }).fill("Sample Staff Updated");
  72  |   await page.getByLabel("Phone number", { exact: true }).fill("+1 555 010 9999");
  73  |   await page.getByRole("button", { name: "Save changes" }).click();
  74  |   await expect.poll(() => Boolean(patchBody)).toBe(true);
  75  |   expect(patchBody).toMatchObject({ full_name: "Sample Staff Updated", phone: "+1 555 010 9999", preferred_language: "en", timezone: "Asia/Kolkata", marketing_opt_in: false });
  76  | });
  77  | 
  78  | test("password change sends current and new passwords and refreshes this device session", async ({ page }) => {
  79  |   let changeBody: Record<string, unknown> | null = null;
  80  |   await authenticate(page);
  81  |   await page.route("**/api/v1/auth/change-password", async (route) => {
  82  |     changeBody = route.request().postDataJSON();
  83  |     await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(tokenPair) });
  84  |   });
  85  |   await page.route("**/api/v1/auth/sessions", (route) => route.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
  86  |   await page.goto("/account/security");
  87  |   await page.getByLabel("Current password", { exact: true }).fill("CurrentSecure123!");
  88  |   await page.getByLabel("New password", { exact: true }).fill("NewSecurePassword123!");
  89  |   await page.getByLabel("Confirm new password", { exact: true }).fill("NewSecurePassword123!");
  90  |   await page.getByRole("button", { name: "Update password" }).click();
  91  |   await expect.poll(() => Boolean(changeBody)).toBe(true);
  92  |   expect(changeBody).toEqual({ current_password: "CurrentSecure123!", new_password: "NewSecurePassword123!" });
  93  | });
  94  | 
  95  | test("MFA can be enabled with an email code", async ({ page }) => {
  96  |   let enableBody: Record<string, unknown> | null = null;
  97  |   let confirmBody: Record<string, unknown> | null = null;
  98  |   await authenticate(page);
  99  |   await page.route("**/api/v1/auth/sessions", (route) => route.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
  100 |   await page.route("**/api/v1/auth/mfa/enable", async (route) => {
  101 |     enableBody = route.request().postDataJSON();
  102 |     await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ mfa_required: true, mfa_token: "opaque-enable-mfa-token-123456789012", method: "email", expires_in: 300 }) });
  103 |   });
  104 |   await page.route("**/api/v1/auth/mfa/enable/confirm", async (route) => {
  105 |     confirmBody = route.request().postDataJSON();
  106 |     await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ message: "Multi-factor authentication is now enabled." }) });
  107 |   });
  108 |   await page.goto("/account/security");
  109 |   await page.getByLabel("Confirm your password", { exact: true }).fill("CurrentSecure123!");
  110 |   await page.getByRole("button", { name: "Enable MFA" }).click();
  111 |   await page.getByLabel("Verification code", { exact: true }).fill("123456");
  112 |   await page.getByRole("button", { name: "Confirm and enable MFA" }).click();
  113 |   await expect(page.getByText("MFA is enabled")).toBeVisible();
  114 |   expect(enableBody).toEqual({ password: "CurrentSecure123!" });
  115 |   expect(confirmBody).toEqual({ mfa_token: "opaque-enable-mfa-token-123456789012", code: "123456" });
  116 | });
  117 | 
  118 | test("MFA can be disabled after password confirmation", async ({ page }) => {
  119 |   const mfaUser = { ...user, mfa_enabled: true };
  120 |   let disableBody: Record<string, unknown> | null = null;
  121 |   await authenticate(page, mfaUser);
  122 |   await page.route("**/api/v1/auth/sessions", (route) => route.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
  123 |   await page.route("**/api/v1/auth/mfa/disable", async (route) => {
  124 |     disableBody = route.request().postDataJSON();
  125 |     await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ message: "Multi-factor authentication is now disabled." }) });
  126 |   });
  127 |   await page.goto("/account/security");
  128 |   await page.getByLabel("Confirm your password", { exact: true }).fill("CurrentSecure123!");
  129 |   await page.getByRole("button", { name: "Disable MFA" }).click();
  130 |   await expect(page.getByText("MFA is currently disabled")).toBeVisible();
  131 |   expect(disableBody).toEqual({ password: "CurrentSecure123!" });
  132 | });
  133 | 
  134 | test("active sessions can be listed and a non-current session revoked", async ({ page }) => {
  135 |   let deleteUrl = "";
  136 |   await authenticate(page);
  137 |   await page.route("**/api/v1/auth/sessions", (route) => route.fulfill({
  138 |     status: 200, contentType: "application/json", body: JSON.stringify([
  139 |       { id: "current-session-id", created_at: "2026-12-30T10:00:00Z", last_used_at: "2026-12-31T10:00:00Z", expires_at: "2027-01-30T10:00:00Z", user_agent: "Chrome on Windows", ip_address: "192.0.2.10", is_current: true },
  140 |       { id: "other-session-id", created_at: "2026-12-29T10:00:00Z", last_used_at: "2026-12-30T10:00:00Z", expires_at: "2027-01-29T10:00:00Z", user_agent: "Safari on iPhone", ip_address: "192.0.2.11", is_current: false },
  141 |     ]),
  142 |   }));
  143 |   await page.route("**/api/v1/auth/sessions/other-session-id", async (route) => {
  144 |     deleteUrl = route.request().url();
  145 |     await route.fulfill({ status: 204 });
  146 |   });
  147 |   await page.goto("/account/security");
  148 |   await expect(page.getByText("Chrome on Windows")).toBeVisible();
  149 |   await expect(page.getByText("Safari on iPhone")).toBeVisible();
```