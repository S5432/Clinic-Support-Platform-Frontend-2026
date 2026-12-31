# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: phase2-account-part2.spec.ts >> profile page loads and saves supported personal preferences
- Location: e2e\phase2-account-part2.spec.ts:93:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.fill: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByLabel('Phone number', { exact: true })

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
          - /url: /staff
          - generic [ref=e8]:
            - img "CareLingua" [ref=e9]
            - generic [ref=e15]: CareLingua
        - button "Close navigation menu" [ref=e16] [cursor=pointer]
      - navigation "Staff navigation" [ref=e20]:
        - list [ref=e21]:
          - listitem [ref=e22]:
            - link "Dashboard" [ref=e23] [cursor=pointer]:
              - /url: /staff
          - listitem [ref=e30]:
            - link "Appointments" [ref=e31] [cursor=pointer]:
              - /url: /staff/appointments
          - listitem [ref=e35]:
            - link "Requests" [ref=e36] [cursor=pointer]:
              - /url: /staff/requests
          - listitem [ref=e41]:
            - link "Escalations" [ref=e42] [cursor=pointer]:
              - /url: /staff/escalations
          - listitem [ref=e46]:
            - link "Leads" [ref=e47] [cursor=pointer]:
              - /url: /staff/leads
          - listitem [ref=e54]:
            - link "Knowledge" [ref=e55] [cursor=pointer]:
              - /url: /staff/knowledge
        - paragraph [ref=e59]: Account
        - list [ref=e60]:
          - listitem [ref=e61]:
            - link "Account" [ref=e62] [cursor=pointer]:
              - /url: ""
          - listitem [ref=e67]:
            - link "Security" [ref=e68] [cursor=pointer]:
              - /url: /account/security
      - generic [ref=e73]:
        - generic [ref=e74]:
          - generic [aria-hidden] [ref=e75]: SS
          - generic [ref=e76]:
            - paragraph [ref=e77]: Sample Staff
            - paragraph [ref=e78]: staff@example.test
        - button "Sign out" [ref=e79] [cursor=pointer]
    - generic [ref=e84]:
      - banner [ref=e85]:
        - generic [ref=e86]:
          - generic [ref=e87]: Staff
          - strong [ref=e88]: Account
        - button "Search ⌘ K" [disabled] [ref=e89]:
          - generic [ref=e93]: Search
          - generic [ref=e94]: ⌘ K
        - generic [ref=e95]:
          - generic [ref=e100]: Language
          - combobox "Language" [ref=e101]:
            - option "English" [selected]
            - option "Português (Brasil)"
            - option "Deutsch"
            - option "Nederlands"
            - option "Español"
        - 'button "Theme: system. Switch to light." [ref=e102] [cursor=pointer]'
        - button "Notifications" [disabled] [ref=e106]
        - button "SS Account menu" [ref=e111] [cursor=pointer]:
          - generic [aria-hidden] [ref=e112]: SS
      - main [ref=e113]:
        - generic [ref=e115]:
          - heading "Profile" [level=1] [ref=e116]
          - paragraph [ref=e117]: Manage your personal details, language and contact preferences.
        - generic [ref=e118]:
          - generic [ref=e119]:
            - generic [ref=e121]:
              - heading "Personal details" [level=2] [ref=e122]
              - paragraph [ref=e123]: Your email address cannot be changed here.
            - generic [ref=e124]:
              - generic [aria-hidden] [ref=e125]: SS
              - generic [ref=e126]:
                - paragraph [ref=e127]: Sample Staff
                - paragraph [ref=e128]: staff@example.test
            - generic [ref=e129]:
              - generic [ref=e130]:
                - generic [ref=e131]: Full name
                - textbox "Full name" [active] [ref=e133]: Sample Staff Updated
                - paragraph [ref=e134]: 20/120 characters
              - generic [ref=e135]:
                - generic [ref=e136]: Phone number (optional)
                - textbox "Phone number (optional)" [ref=e138]: +1 555 010 1234
                - paragraph [ref=e139]: Include your country code, for example +1 555 010 1234.
              - generic [ref=e140]:
                - generic [ref=e141]: Preferred language
                - combobox "Preferred language" [ref=e143]:
                  - option "English" [selected]
                  - option "Português (Brasil)"
                  - option "Deutsch"
                  - option "Nederlands"
                  - option "Español"
              - generic [ref=e144]:
                - generic [ref=e145]: Time zone
                - textbox "Time zone" [ref=e147]: Asia/Kolkata
                - paragraph [ref=e148]: Use an IANA time zone such as Asia/Kolkata.
              - generic [ref=e149]:
                - checkbox "I agree to receive occasional product and clinic updates." [ref=e150]
                - generic [ref=e151]: I agree to receive occasional product and clinic updates.
              - generic [ref=e152]:
                - button "Save changes" [ref=e153] [cursor=pointer]
                - button "Discard" [ref=e155] [cursor=pointer]
          - generic [ref=e157]:
            - heading "Account details" [level=2] [ref=e160]
            - generic [ref=e161]:
              - generic [ref=e162]:
                - term [ref=e163]: Email
                - definition [ref=e164]:
                  - text: staff@example.test
                  - generic [ref=e165]: Verified
              - generic [ref=e167]:
                - term [ref=e168]: Roles
                - definition [ref=e169]:
                  - generic [ref=e170]: staff
              - generic [ref=e171]:
                - term [ref=e172]: Status
                - definition [ref=e173]:
                  - generic [ref=e174]: Active
              - generic [ref=e176]:
                - term [ref=e177]: Multi-factor authentication
                - definition [ref=e178]:
                  - generic [ref=e179]: Disabled
              - generic [ref=e180]:
                - term [ref=e181]: Member since
                - definition [ref=e182]: Jan 1, 2026
              - generic [ref=e183]:
                - term [ref=e184]: Last updated
                - definition [ref=e185]: Jan 1, 2026, 5:30 AM
  - region "Notifications"
```

# Test source

```ts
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
  50  |   await page.route("**/api/v1/auth/invitations/preview", (route) =>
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
  62  |   await page.route("**/api/v1/auth/invitations/accept", async (route) => {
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
  75  |   await expect(page.getByText("new-doctor@example.test")).toBeVisible();
  76  |   await expect(page.getByText(/doctor/)).toBeVisible();
  77  |   await expect(page).toHaveURL(/\/accept-invitation$/);
  78  |   await page
  79  |     .getByLabel("New password", { exact: true })
  80  |     .fill("DoctorSecurePassword123!");
  81  |   await page
  82  |     .getByLabel("Confirm new password", { exact: true })
  83  |     .fill("DoctorSecurePassword123!");
  84  |   await page.getByRole("button", { name: "Accept invitation" }).click();
  85  |   await expect(page).toHaveURL(/\/login$/);
  86  |   expect(acceptBody).toMatchObject({
  87  |     token: "one-time-invitation-token-1234567890",
  88  |     password: "DoctorSecurePassword123!",
  89  |     full_name: "New Doctor",
  90  |   });
  91  | });
  92  | 
  93  | test("profile page loads and saves supported personal preferences", async ({
  94  |   page,
  95  | }) => {
  96  |   let patchBody: Record<string, unknown> | null = null;
  97  |   await authenticate(page);
  98  |   await page.route("**/api/v1/users/me", async (route) => {
  99  |     if (route.request().method() === "PATCH") {
  100 |       patchBody = route.request().postDataJSON();
  101 |       await route.fulfill({
  102 |         status: 200,
  103 |         contentType: "application/json",
  104 |         body: JSON.stringify({
  105 |           ...user,
  106 |           ...patchBody,
  107 |           updated_at: "2026-12-31T12:00:00Z",
  108 |         }),
  109 |       });
  110 |     } else {
  111 |       await route.fulfill({
  112 |         status: 200,
  113 |         contentType: "application/json",
  114 |         body: JSON.stringify(user),
  115 |       });
  116 |     }
  117 |   });
  118 |   await page.goto("/account");
  119 |   await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  120 |   await page
  121 |     .getByLabel("Full name", { exact: true })
  122 |     .fill("Sample Staff Updated");
  123 |   await page
  124 |     .getByLabel("Phone number", { exact: true })
> 125 |     .fill("+1 555 010 9999");
      |      ^ Error: locator.fill: Test timeout of 30000ms exceeded.
  126 |   await page.getByRole("button", { name: "Save changes" }).click();
  127 |   await expect.poll(() => Boolean(patchBody)).toBe(true);
  128 |   expect(patchBody).toMatchObject({
  129 |     full_name: "Sample Staff Updated",
  130 |     phone: "+1 555 010 9999",
  131 |     preferred_language: "en",
  132 |     timezone: "Asia/Kolkata",
  133 |     marketing_opt_in: false,
  134 |   });
  135 | });
  136 | 
  137 | test("password change sends current and new passwords and refreshes this device session", async ({
  138 |   page,
  139 | }) => {
  140 |   let changeBody: Record<string, unknown> | null = null;
  141 |   await authenticate(page);
  142 |   await page.route("**/api/v1/auth/change-password", async (route) => {
  143 |     changeBody = route.request().postDataJSON();
  144 |     await route.fulfill({
  145 |       status: 200,
  146 |       contentType: "application/json",
  147 |       body: JSON.stringify(tokenPair),
  148 |     });
  149 |   });
  150 |   await page.route("**/api/v1/auth/sessions", (route) =>
  151 |     route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  152 |   );
  153 |   await page.goto("/account/security");
  154 |   await page
  155 |     .getByLabel("Current password", { exact: true })
  156 |     .fill("CurrentSecure123!");
  157 |   await page
  158 |     .getByLabel("New password", { exact: true })
  159 |     .fill("NewSecurePassword123!");
  160 |   await page
  161 |     .getByLabel("Confirm new password", { exact: true })
  162 |     .fill("NewSecurePassword123!");
  163 |   await page.getByRole("button", { name: "Update password" }).click();
  164 |   await expect.poll(() => Boolean(changeBody)).toBe(true);
  165 |   expect(changeBody).toEqual({
  166 |     current_password: "CurrentSecure123!",
  167 |     new_password: "NewSecurePassword123!",
  168 |   });
  169 | });
  170 | 
  171 | test("MFA can be enabled with an email code", async ({ page }) => {
  172 |   let enableBody: Record<string, unknown> | null = null;
  173 |   let confirmBody: Record<string, unknown> | null = null;
  174 |   await authenticate(page);
  175 |   await page.route("**/api/v1/auth/sessions", (route) =>
  176 |     route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  177 |   );
  178 |   await page.route("**/api/v1/auth/mfa/enable", async (route) => {
  179 |     enableBody = route.request().postDataJSON();
  180 |     await route.fulfill({
  181 |       status: 200,
  182 |       contentType: "application/json",
  183 |       body: JSON.stringify({
  184 |         mfa_required: true,
  185 |         mfa_token: "opaque-enable-mfa-token-123456789012",
  186 |         method: "email",
  187 |         expires_in: 300,
  188 |       }),
  189 |     });
  190 |   });
  191 |   await page.route("**/api/v1/auth/mfa/enable/confirm", async (route) => {
  192 |     confirmBody = route.request().postDataJSON();
  193 |     await route.fulfill({
  194 |       status: 200,
  195 |       contentType: "application/json",
  196 |       body: JSON.stringify({
  197 |         message: "Multi-factor authentication is now enabled.",
  198 |       }),
  199 |     });
  200 |   });
  201 |   await page.goto("/account/security");
  202 |   await page
  203 |     .getByLabel("Confirm your password", { exact: true })
  204 |     .fill("CurrentSecure123!");
  205 |   await page.getByRole("button", { name: "Enable MFA" }).click();
  206 |   await page.getByLabel("Verification code", { exact: true }).fill("123456");
  207 |   await page.getByRole("button", { name: "Confirm and enable MFA" }).click();
  208 |   await expect(page.getByText("MFA is enabled")).toBeVisible();
  209 |   expect(enableBody).toEqual({ password: "CurrentSecure123!" });
  210 |   expect(confirmBody).toEqual({
  211 |     mfa_token: "opaque-enable-mfa-token-123456789012",
  212 |     code: "123456",
  213 |   });
  214 | });
  215 | 
  216 | test("MFA can be disabled after password confirmation", async ({ page }) => {
  217 |   const mfaUser = { ...user, mfa_enabled: true };
  218 |   let disableBody: Record<string, unknown> | null = null;
  219 |   await authenticate(page, mfaUser);
  220 |   await page.route("**/api/v1/auth/sessions", (route) =>
  221 |     route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  222 |   );
  223 |   await page.route("**/api/v1/auth/mfa/disable", async (route) => {
  224 |     disableBody = route.request().postDataJSON();
  225 |     await route.fulfill({
```