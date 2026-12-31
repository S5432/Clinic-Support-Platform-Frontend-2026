# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase2-auth-part1.spec.ts >> login handles the 202 MFA challenge and accepts a pasted six-digit code
- Location: e2e\phase2-auth-part1.spec.ts:49:1

# Error details

```
Error: locator.fill: Error: strict mode violation: getByLabel('Password') resolved to 2 elements:
    1) <input value="" id="_r_1_" type="password" name="password" class="input input--trailing" autocomplete="current-password"/> aka getByRole('textbox', { name: 'Password' })
    2) <button type="button" aria-pressed="false" class="field__toggle" aria-label="Show password">…</button> aka getByRole('button', { name: 'Show password' })

Call log:
  - waiting for getByLabel('Password')

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e3]:
    - link "Skip to content" [ref=e4] [cursor=pointer]:
      - /url: "#main"
    - banner [ref=e5]:
      - link "CareLingua home" [ref=e6] [cursor=pointer]:
        - /url: ""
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
            - heading "Sign in" [level=1] [ref=e54]
            - paragraph [ref=e55]: Welcome back. Enter your details to continue.
          - generic [ref=e56]:
            - generic [ref=e57]:
              - generic [ref=e58]: Email
              - textbox "Email" [active] [ref=e60]: patient@example.test
            - generic [ref=e61]:
              - generic [ref=e62]: Password
              - generic [ref=e63]:
                - textbox "Password" [ref=e64]
                - button "Show password" [ref=e65] [cursor=pointer]
            - link "Forgot password?" [ref=e70] [cursor=pointer]:
              - /url: /forgot-password
            - button "Sign in" [ref=e71] [cursor=pointer]
          - paragraph [ref=e73]:
            - text: New here?
            - link "Create account" [ref=e74] [cursor=pointer]:
              - /url: /register
    - contentinfo [ref=e75]: © 2026 CareLingua
  - region "Notifications"
```

# Test source

```ts
  1   | import { expect, test } from "@playwright/test";
  2   | 
  3   | const user = {
  4   |   id: "phase2-patient",
  5   |   email: "patient@example.test",
  6   |   full_name: "Sample Patient",
  7   |   roles: ["patient"],
  8   |   is_active: true,
  9   |   is_verified: true,
  10  |   preferred_language: "en",
  11  |   created_at: "2026-01-01T00:00:00Z",
  12  |   updated_at: "2026-01-01T00:00:00Z",
  13  | };
  14  | 
  15  | const tokenResponse = {
  16  |   access_token: "phase2-access-token",
  17  |   refresh_token: "phase2-refresh-token",
  18  |   token_type: "bearer",
  19  |   expires_in: 900,
  20  |   user,
  21  | };
  22  | 
  23  | test("patient registration sends required privacy consent and profile preferences", async ({ page }) => {
  24  |   let payload: Record<string, unknown> | null = null;
  25  |   await page.route("**/api/v1/auth/register", async (route) => {
  26  |     payload = route.request().postDataJSON();
  27  |     await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify(user) });
  28  |   });
  29  | 
  30  |   await page.goto("/register");
  31  |   await page.getByLabel("Full name").fill("Sample Patient");
  32  |   await page.getByLabel("Email").fill("patient@example.test");
  33  |   await page.getByLabel("Password", { exact: true }).fill("PatientSecure123!");
  34  |   await page.getByLabel("Confirm password").fill("PatientSecure123!");
  35  |   await page.getByLabel(/I have read and accept the privacy notice/).check();
  36  |   await page.getByRole("button", { name: "Create account" }).click();
  37  | 
  38  |   await expect(page).toHaveURL(/\/check-email$/);
  39  |   expect(payload).toMatchObject({
  40  |     email: "patient@example.test",
  41  |     full_name: "Sample Patient",
  42  |     accept_privacy_notice: true,
  43  |     marketing_opt_in: false,
  44  |     preferred_language: "en",
  45  |   });
  46  |   expect(typeof payload?.timezone).toBe("string");
  47  | });
  48  | 
  49  | test("login handles the 202 MFA challenge and accepts a pasted six-digit code", async ({ page }) => {
  50  |   let verifyPayload: Record<string, unknown> | null = null;
  51  |   await page.route("**/api/v1/auth/login", async (route) => route.fulfill({
  52  |     status: 202,
  53  |     contentType: "application/json",
  54  |     body: JSON.stringify({ mfa_required: true, mfa_token: "opaque-phase2-challenge-token-1234567890", method: "email", expires_in: 300 }),
  55  |   }));
  56  |   await page.route("**/api/v1/auth/mfa/verify", async (route) => {
  57  |     verifyPayload = route.request().postDataJSON();
  58  |     await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(tokenResponse) });
  59  |   });
  60  | 
  61  |   await page.goto("/login");
  62  |   await page.getByLabel("Email").fill("patient@example.test");
> 63  |   await page.getByLabel("Password").fill("PatientSecure123!");
      |                                     ^ Error: locator.fill: Error: strict mode violation: getByLabel('Password') resolved to 2 elements:
  64  |   await page.getByRole("button", { name: "Sign in" }).click();
  65  |   await expect(page).toHaveURL(/\/mfa$/);
  66  |   await expect(page.getByRole("heading", { name: "Verify it’s you" })).toBeVisible();
  67  |   await expect(page.locator('[aria-label="Code digit 1"]')).toBeEnabled();
  68  |   expect(await page.evaluate(() => sessionStorage.getItem("sv.refresh"))).toBeNull();
  69  | 
  70  |   await page.locator('[aria-label="Code digit 1"]').evaluate((element) => {
  71  |     const clipboard = new DataTransfer();
  72  |     clipboard.setData("text/plain", "123456");
  73  |     element.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, clipboardData: clipboard }));
  74  |   });
  75  |   await page.getByRole("button", { name: "Verify code" }).click();
  76  | 
  77  |   await expect(page).toHaveURL(/\/app$/);
  78  |   expect(verifyPayload).toMatchObject({ mfa_token: "opaque-phase2-challenge-token-1234567890", code: "123456" });
  79  | });
  80  | 
  81  | test("forgot password displays a neutral response after the backend accepts the request", async ({ page }) => {
  82  |   await page.route("**/api/v1/auth/forgot-password", async (route) => route.fulfill({
  83  |     status: 202,
  84  |     contentType: "application/json",
  85  |     body: JSON.stringify({ message: "If an account exists for that email, a password reset link has been sent." }),
  86  |   }));
  87  |   await page.goto("/forgot-password");
  88  |   await page.getByLabel("Email").fill("unknown@example.test");
  89  |   await page.getByRole("button", { name: "Send reset link" }).click();
  90  |   await expect(page.getByText(/If an account exists for/)).toBeVisible();
  91  | });
  92  | 
  93  | test("reset password consumes the URL token and removes it from the address bar", async ({ page }) => {
  94  |   let payload: Record<string, unknown> | null = null;
  95  |   await page.route("**/api/v1/auth/reset-password", async (route) => {
  96  |     payload = route.request().postDataJSON();
  97  |     await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ message: "Password updated successfully." }) });
  98  |   });
  99  |   await page.goto("/reset-password?token=one-time-reset-token-1234567890");
  100 |   await expect(page.getByRole("heading", { name: "Choose a new password" })).toBeVisible();
  101 |   await expect(page).toHaveURL(/\/reset-password$/);
  102 |   await page.getByLabel("New password").fill("PatientNewSecure123!");
  103 |   await page.getByLabel("Confirm new password").fill("PatientNewSecure123!");
  104 |   await page.getByRole("button", { name: "Update password" }).click();
  105 |   await expect(page).toHaveURL(/\/login$/);
  106 |   expect(payload).toMatchObject({ token: "one-time-reset-token-1234567890", new_password: "PatientNewSecure123!" });
  107 | });
  108 | 
  109 | test("email verification removes its token from the address bar", async ({ page }) => {
  110 |   let payload: Record<string, unknown> | null = null;
  111 |   await page.route("**/api/v1/auth/verify-email", async (route) => {
  112 |     payload = route.request().postDataJSON();
  113 |     await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ message: "Email verified." }) });
  114 |   });
  115 |   await page.goto("/verify-email?token=one-time-verification-token-123456");
  116 |   await expect(page.getByRole("heading", { name: "Email verified" })).toBeVisible();
  117 |   await expect(page).toHaveURL(/\/verify-email$/);
  118 |   expect(payload).toMatchObject({ token: "one-time-verification-token-123456" });
  119 | });
  120 | 
  121 | 
  122 | test("MFA resend uses the in-memory challenge token after the resend cooldown", async ({ page }) => {
  123 |   let resendPayload: Record<string, unknown> | null = null;
  124 |   await page.route("**/api/v1/auth/login", async (route) => route.fulfill({
  125 |     status: 202,
  126 |     contentType: "application/json",
  127 |     body: JSON.stringify({ mfa_required: true, mfa_token: "opaque-phase2-resend-token-1234567890", method: "email", expires_in: 300 }),
  128 |   }));
  129 |   await page.route("**/api/v1/auth/mfa/resend", async (route) => {
  130 |     resendPayload = route.request().postDataJSON();
  131 |     await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ mfa_required: true, mfa_token: "opaque-phase2-resend-token-1234567890", method: "email", expires_in: 300 }) });
  132 |   });
  133 |   await page.goto("/login");
  134 |   await page.getByLabel("Email").fill("patient@example.test");
  135 |   await page.getByLabel("Password").fill("PatientSecure123!");
  136 |   await page.getByRole("button", { name: "Sign in" }).click();
  137 |   await expect(page).toHaveURL(/\/mfa$/);
  138 |   const resendButton = page.locator(".mfa-resend button");
  139 |   await expect(resendButton).toBeEnabled({ timeout: 5000 });
  140 |   await resendButton.click();
  141 |   await expect.poll(() => Boolean(resendPayload)).toBe(true);
  142 |   expect(resendPayload).toMatchObject({ mfa_token: "opaque-phase2-resend-token-1234567890" });
  143 | });
  144 | 
  145 | 
  146 | test("verification resend gives the same neutral response without account discovery", async ({ page }) => {
  147 |   let requestBody: Record<string, unknown> | null = null;
  148 |   await page.route("**/api/v1/auth/resend-verification", async (route) => {
  149 |     requestBody = route.request().postDataJSON();
  150 |     await route.fulfill({ status: 202, contentType: "application/json", body: JSON.stringify({ message: "If that account exists and is not verified, a new email has been sent." }) });
  151 |   });
  152 |   await page.goto("/resend-verification");
  153 |   await page.getByLabel("Email").fill("not-known@example.test");
  154 |   await page.getByRole("button", { name: "Resend verification email" }).click();
  155 |   await expect(page.getByText(/If that address has an unverified account/)).toBeVisible();
  156 |   expect(requestBody).toMatchObject({ email: "not-known@example.test" });
  157 | });
  158 | 
```