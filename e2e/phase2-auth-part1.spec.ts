import { expect, test } from "@playwright/test";

const user = {
  id: "phase2-patient",
  email: "patient@example.test",
  full_name: "Sample Patient",
  roles: ["patient"],
  is_active: true,
  is_verified: true,
  preferred_language: "en",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

const tokenResponse = {
  access_token: "phase2-access-token",
  refresh_token: "phase2-refresh-token",
  token_type: "bearer",
  expires_in: 900,
  user,
};

test("patient registration sends required privacy consent and profile preferences", async ({
  page,
}) => {
  let payload: Record<string, unknown> | null = null;
  await page.route("**/api/v1/auth/register", async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify(user),
    });
  });

  await page.goto("/register");
  await page.getByLabel("Full name").fill("Sample Patient");
  await page.getByLabel("Email").fill("patient@example.test");
  await page.getByLabel("Password", { exact: true }).fill("PatientSecure123!");
  await page.getByLabel("Confirm password").fill("PatientSecure123!");
  await page.getByLabel(/I have read and accept the privacy notice/).check();
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL(/\/check-email$/);
  expect(payload).toMatchObject({
    email: "patient@example.test",
    full_name: "Sample Patient",
    accept_privacy_notice: true,
    marketing_opt_in: false,
    preferred_language: "en",
  });
  expect(typeof payload?.timezone).toBe("string");
});

test("login handles the 202 MFA challenge and accepts a pasted six-digit code", async ({
  page,
}) => {
  let verifyPayload: Record<string, unknown> | null = null;
  await page.route("**/api/v1/auth/login", async (route) =>
    route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({
        mfa_required: true,
        mfa_token: "opaque-phase2-challenge-token-1234567890",
        method: "email",
        expires_in: 300,
      }),
    }),
  );
  await page.route("**/api/v1/auth/mfa/verify", async (route) => {
    verifyPayload = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(tokenResponse),
    });
  });

  await page.goto("/login");
  await page.getByLabel("Email").fill("patient@example.test");
  await page
    .getByRole("textbox", { name: "Password" })
    .fill("PatientSecure123!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/mfa$/);
  await expect(
    page.getByRole("heading", { name: "Verify it’s you" }),
  ).toBeVisible();
  await expect(page.locator('[aria-label="Code digit 1"]')).toBeEnabled();
  expect(
    await page.evaluate(() => sessionStorage.getItem("sv.refresh")),
  ).toBeNull();

  await page.locator('[aria-label="Code digit 1"]').evaluate((element) => {
    const clipboard = new DataTransfer();
    clipboard.setData("text/plain", "123456");
    element.dispatchEvent(
      new ClipboardEvent("paste", { bubbles: true, clipboardData: clipboard }),
    );
  });
  await page.getByRole("button", { name: "Verify code" }).click();

  await expect(page).toHaveURL(/\/app$/);
  expect(verifyPayload).toMatchObject({
    mfa_token: "opaque-phase2-challenge-token-1234567890",
    code: "123456",
  });
});

test("forgot password displays a neutral response after the backend accepts the request", async ({
  page,
}) => {
  await page.route("**/api/v1/auth/forgot-password", async (route) =>
    route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({
        message:
          "If an account exists for that email, a password reset link has been sent.",
      }),
    }),
  );
  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill("unknown@example.test");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText(/If an account exists for/)).toBeVisible();
});

test("reset password consumes the URL token and removes it from the address bar", async ({
  page,
}) => {
  let payload: Record<string, unknown> | null = null;
  await page.route("**/api/v1/auth/reset-password", async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ message: "Password updated successfully." }),
    });
  });
  await page.goto("/reset-password?token=one-time-reset-token-1234567890");
  await expect(
    page.getByRole("heading", { name: "Choose a new password" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/reset-password$/);
  // await page.getByLabel("New password").fill("PatientNewSecure123!");
  await page .getByLabel("New password", { exact: true }) .fill("PatientNewSecure123!");
  await page .getByLabel("Confirm new password", { exact: true }) .fill("PatientNewSecure123!");
  await page.getByLabel("Confirm new password").fill("PatientNewSecure123!");
  await page.getByRole("button", { name: "Update password" }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(payload).toMatchObject({
    token: "one-time-reset-token-1234567890",
    new_password: "PatientNewSecure123!",
  });
});

test("email verification removes its token from the address bar", async ({
  page,
}) => {
  let payload: Record<string, unknown> | null = null;
  await page.route("**/api/v1/auth/verify-email", async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ message: "Email verified." }),
    });
  });
  await page.goto("/verify-email?token=one-time-verification-token-123456");
  await expect(
    page.getByRole("heading", { name: "Email verified" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/verify-email$/);
  expect(payload).toMatchObject({
    token: "one-time-verification-token-123456",
  });
});

test("MFA resend uses the in-memory challenge token after the resend cooldown", async ({
  page,
}) => {
  let resendPayload: Record<string, unknown> | null = null;
  await page.route("**/api/v1/auth/login", async (route) =>
    route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({
        mfa_required: true,
        mfa_token: "opaque-phase2-resend-token-1234567890",
        method: "email",
        expires_in: 300,
      }),
    }),
  );
  await page.route("**/api/v1/auth/mfa/resend", async (route) => {
    resendPayload = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        mfa_required: true,
        mfa_token: "opaque-phase2-resend-token-1234567890",
        method: "email",
        expires_in: 300,
      }),
    });
  });
  await page.goto("/login");
  await page.getByLabel("Email").fill("patient@example.test");
  await page
    .getByRole("textbox", { name: "Password" })
    .fill("PatientSecure123!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/mfa$/);
  const resendButton = page.locator(".mfa-resend button");
  await expect(resendButton).toBeEnabled({ timeout: 5000 });
  await resendButton.click();
  await expect.poll(() => Boolean(resendPayload)).toBe(true);
  expect(resendPayload).toMatchObject({
    mfa_token: "opaque-phase2-resend-token-1234567890",
  });
});

test("verification resend gives the same neutral response without account discovery", async ({
  page,
}) => {
  let requestBody: Record<string, unknown> | null = null;
  await page.route("**/api/v1/auth/resend-verification", async (route) => {
    requestBody = route.request().postDataJSON();
    await route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({
        message:
          "If that account exists and is not verified, a new email has been sent.",
      }),
    });
  });
  await page.goto("/resend-verification");
  await page.getByLabel("Email").fill("not-known@example.test");
  await page.getByRole("button", { name: "Resend verification email" }).click();
  await expect(
    page.getByText(/If that address has an unverified account/),
  ).toBeVisible();
  expect(requestBody).toMatchObject({ email: "not-known@example.test" });
});
