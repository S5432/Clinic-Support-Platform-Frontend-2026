import { expect, test, type Page } from "@playwright/test";

const user = {
  id: "phase2-staff",
  email: "staff@example.test",
  full_name: "Sample Staff",
  roles: ["staff"],
  is_active: true,
  is_verified: true,
  preferred_language: "en",
  phone: "+1 555 010 1234",
  timezone: "Asia/Kolkata",
  marketing_opt_in: false,
  mfa_enabled: false,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

const tokenPair = {
  access_token: "phase2-account-access-token",
  refresh_token: "phase2-account-refresh-token",
  token_type: "bearer",
  expires_in: 900,
};

async function authenticate(page: Page, profile = user) {
  await page.addInitScript(() =>
    sessionStorage.setItem("sv.refresh", "phase2-existing-refresh-token"),
  );
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(tokenPair),
    }),
  );
  await page.route("**/api/v1/users/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(profile),
    }),
  );
}

test("invitation preview shows the invited role and acceptance sets the 12-character password", async ({
  page,
}) => {
  let acceptBody: Record<string, unknown> | null = null;
  await page.route("**/auth/invitations/preview**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        email: "new-doctor@example.test",
        full_name: "New Doctor",
        role: "doctor",
        expires_at: "2027-01-02T00:00:00Z",
      }),
    }),
  );
  await page.route("**/auth/invitations/accept**", async (route) => {
    acceptBody = route.request().postDataJSON();
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        message: "Your account is ready. Please log in.",
      }),
    });
  });
  await page.goto(
    "/accept-invitation?token=one-time-invitation-token-1234567890",
  );
  await expect(page.getByText("new-doctor@example.test")).toBeVisible();
  await expect(
    page.getByText("You have been invited as doctor", { exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/accept-invitation$/);
  await page
    .getByLabel("New password", { exact: true })
    .fill("DoctorSecurePassword123!");
  await page
    .getByLabel("Confirm new password", { exact: true })
    .fill("DoctorSecurePassword123!");
  await page.getByRole("button", { name: "Accept invitation" }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(acceptBody).toMatchObject({
    token: "one-time-invitation-token-1234567890",
    password: "DoctorSecurePassword123!",
    full_name: "New Doctor",
  });
});

test("profile page loads and saves supported personal preferences", async ({
  page,
}) => {
  let patchBody: Record<string, unknown> | null = null;
  await authenticate(page);
  await page.route("**/api/v1/users/me", async (route) => {
    if (route.request().method() === "PATCH") {
      patchBody = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ...user,
          ...patchBody,
          updated_at: "2026-12-31T12:00:00Z",
        }),
      });
    } else {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(user),
      });
    }
  });
  await page.goto("/account");
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  await page
    .getByLabel("Full name", { exact: true })
    .fill("Sample Staff Updated");
  await page
    .getByLabel("Phone number", { exact: true })
    .fill("+1 555 010 9999");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect.poll(() => Boolean(patchBody)).toBe(true);
  expect(patchBody).toMatchObject({
    full_name: "Sample Staff Updated",
    phone: "+1 555 010 9999",
    preferred_language: "en",
    timezone: "Asia/Kolkata",
    marketing_opt_in: false,
  });
});

test("password change sends current and new passwords and refreshes this device session", async ({
  page,
}) => {
  let changeBody: Record<string, unknown> | null = null;
  await authenticate(page);
  await page.route("**/api/v1/auth/change-password", async (route) => {
    changeBody = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(tokenPair),
    });
  });
  await page.route("**/api/v1/auth/sessions", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.goto("/account/security");
  await page
    .getByLabel("Current password", { exact: true })
    .fill("CurrentSecure123!");
  await page
    .getByLabel("New password", { exact: true })
    .fill("NewSecurePassword123!");
  await page
    .getByLabel("Confirm new password", { exact: true })
    .fill("NewSecurePassword123!");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect.poll(() => Boolean(changeBody)).toBe(true);
  expect(changeBody).toEqual({
    current_password: "CurrentSecure123!",
    new_password: "NewSecurePassword123!",
  });
});

test("MFA can be enabled with an email code", async ({ page }) => {
  let enableBody: Record<string, unknown> | null = null;
  let confirmBody: Record<string, unknown> | null = null;
  await authenticate(page);
  await page.route("**/api/v1/auth/sessions", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.route("**/api/v1/auth/mfa/enable", async (route) => {
    enableBody = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        mfa_required: true,
        mfa_token: "opaque-enable-mfa-token-123456789012",
        method: "email",
        expires_in: 300,
      }),
    });
  });
  await page.route("**/api/v1/auth/mfa/enable/confirm", async (route) => {
    confirmBody = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        message: "Multi-factor authentication is now enabled.",
      }),
    });
  });
  await page.goto("/account/security");
  await page
    .getByLabel("Confirm your password", { exact: true })
    .fill("CurrentSecure123!");
  await page.getByRole("button", { name: "Enable MFA" }).click();
  await page.getByLabel("Verification code", { exact: true }).fill("123456");
  await page.getByRole("button", { name: "Confirm and enable MFA" }).click();
  await expect(page.getByText("MFA is enabled")).toBeVisible();
  expect(enableBody).toEqual({ password: "CurrentSecure123!" });
  expect(confirmBody).toEqual({
    mfa_token: "opaque-enable-mfa-token-123456789012",
    code: "123456",
  });
});

test("MFA can be disabled after password confirmation", async ({ page }) => {
  const mfaUser = { ...user, mfa_enabled: true };
  let disableBody: Record<string, unknown> | null = null;
  await authenticate(page, mfaUser);
  await page.route("**/api/v1/auth/sessions", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.route("**/api/v1/auth/mfa/disable", async (route) => {
    disableBody = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        message: "Multi-factor authentication is now disabled.",
      }),
    });
  });
  await page.goto("/account/security");
  await page
    .getByLabel("Confirm your password", { exact: true })
    .fill("CurrentSecure123!");
  await page.getByRole("button", { name: "Disable MFA" }).click();
  await expect(page.getByText("MFA is currently disabled")).toBeVisible();
  expect(disableBody).toEqual({ password: "CurrentSecure123!" });
});

test("active sessions can be listed and a non-current session revoked", async ({
  page,
}) => {
  let deleteUrl = "";
  await authenticate(page);
  await page.route("**/api/v1/auth/sessions", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          id: "current-session-id",
          created_at: "2026-12-30T10:00:00Z",
          last_used_at: "2026-12-31T10:00:00Z",
          expires_at: "2027-01-30T10:00:00Z",
          user_agent: "Chrome on Windows",
          ip_address: "192.0.2.10",
          is_current: true,
        },
        {
          id: "other-session-id",
          created_at: "2026-12-29T10:00:00Z",
          last_used_at: "2026-12-30T10:00:00Z",
          expires_at: "2027-01-29T10:00:00Z",
          user_agent: "Safari on iPhone",
          ip_address: "192.0.2.11",
          is_current: false,
        },
      ]),
    }),
  );
  await page.route(
    "**/api/v1/auth/sessions/other-session-id",
    async (route) => {
      deleteUrl = route.request().url();
      await route.fulfill({ status: 204 });
    },
  );
  await page.goto("/account/security");
  await expect(page.getByText("Chrome on Windows")).toBeVisible();
  await expect(page.getByText("Safari on iPhone")).toBeVisible();
  await page
    .locator(".session-list__actions")
    .getByRole("button", { name: "Sign out" })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Sign out" })
    .click();
  await expect.poll(() => deleteUrl).toContain("other-session-id");
});

test("sign out everywhere revokes the server session and returns to sign in", async ({
  page,
}) => {
  let called = false;
  await authenticate(page);
  await page.route("**/api/v1/auth/sessions", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.route("**/api/v1/auth/logout-all", async (route) => {
    called = true;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ message: "All sessions have been logged out." }),
    });
  });
  await page.goto("/account/security");
  await page
    .getByRole("button", { name: "Sign out everywhere" })
    .first()
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Sign out everywhere" })
    .click();
  await expect(page).toHaveURL(/\/login$/);
  expect(called).toBe(true);
});
