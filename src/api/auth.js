import { http, tokenStore } from "./http.js";
import { isApiError } from "./errors.js";
import { getMe } from "./users.js";
import { env } from "../config/env.js";

export async function login(email, password) {
  const res = await http.post(
    "/auth/login",
    { email: email.trim(), password },
    { auth: false },
  );
  // A 202 response is an MFA challenge, not an authenticated session. Keep its
  // opaque token in AuthContext memory only; never persist it with session tokens.
  if (res?.mfa_required) return { mfaRequired: true, challenge: res };
  if (env.AUTH_MODE === "body") tokenStore.set(res);
  return { mfaRequired: false, user: res.user };
}

export const register = ({
  email,
  password,
  fullName,
  preferredLanguage,
  timezone,
  acceptPrivacyNotice,
  marketingOptIn,
}) =>
  http.post(
    "/auth/register",
    {
      email: email.trim(),
      password,
      full_name: fullName.trim(),
      preferred_language: preferredLanguage,
      timezone,
      accept_privacy_notice: Boolean(acceptPrivacyNotice),
      marketing_opt_in: Boolean(marketingOptIn),
    },
    { auth: false },
  );

export const verifyEmail = (token) =>
  http.post("/auth/verify-email", { token }, { auth: false });

export async function verifyMfa(mfaToken, code) {
  const result = await http.post(
    "/auth/mfa/verify",
    { mfa_token: mfaToken, code },
    { auth: false },
  );
  if (env.AUTH_MODE === "body") tokenStore.set(result);
  return result.user;
}

export const resendMfa = (mfaToken) =>
  http.post("/auth/mfa/resend", { mfa_token: mfaToken }, { auth: false });

export const startMfaEnable = (password) =>
  http.post("/auth/mfa/enable", { password });

export const confirmMfaEnable = (mfaToken, code) =>
  http.post("/auth/mfa/enable/confirm", { mfa_token: mfaToken, code });

export const disableMfa = (password) =>
  http.post("/auth/mfa/disable", { password });

export const resendVerification = (email) =>
  http.post(
    "/auth/resend-verification",
    { email: email.trim() },
    { auth: false },
  );

export const forgotPassword = (email) =>
  http.post("/auth/forgot-password", { email: email.trim() }, { auth: false });

export const resetPassword = (token, newPassword) =>
  http.post(
    "/auth/reset-password",
    { token, new_password: newPassword },
    { auth: false },
  );

/** The response holds a NEW token pair for this device - the old tokens are already dead. */
export async function changePassword(currentPassword, newPassword) {
  const pair = await http.post("/auth/change-password", {
    current_password: currentPassword,
    new_password: newPassword,
  });
  if (env.AUTH_MODE === "body") tokenStore.set(pair);
}

export async function logout() {
  try {
    if (env.AUTH_MODE === "cookie" || tokenStore.hasRefresh())
      await http.post("/auth/logout");
  } catch {
    /* always clear local tokens, even if the call fails */
  } finally {
    tokenStore.clear();
  }
}

/** Unlike logout(), local tokens are only cleared on success: if the call fails, other sessions are still alive. */
export async function logoutAll() {
  await http.post("/auth/logout-all");
  tokenStore.clear();
}

// Verification tokens are single-use. React StrictMode runs effects twice in development, which would
// burn the token on the first call and show "expired" on the second. Share one request per token.
const verifyCalls = new Map();
export function verifyEmailOnce(token) {
  if (!verifyCalls.has(token)) {
    const call = verifyEmail(token);
    verifyCalls.set(token, call);
    // A definitive answer (success / expired link) is cached; transient failures can be retried.
    call.catch((err) => {
      if (!(isApiError(err) && err.code === "INVALID_VERIFICATION_TOKEN"))
        verifyCalls.delete(token);
    });
  }
  return verifyCalls.get(token);
}

let restoring = null;
/**
 * Called once on app start. With TOKEN_STORAGE=session a refresh token may exist: trade it for a fresh
 * access token and load the profile. Resolves to the user, or null when nobody is signed in.
 * Rejects only for transient problems (network / 5xx) so the UI can offer "Try again" instead of logging out.
 */
export function restoreSession() {
  if (!restoring) {
    restoring = (async () => {
      if (env.AUTH_MODE === "body" && !tokenStore.hasRefresh()) return null;
      try {
        await http.refreshTokens();
        return await getMe();
      } catch (err) {
        if (
          isApiError(err) &&
          err.status >= 400 &&
          err.status < 500 &&
          err.code !== "RATE_LIMIT_EXCEEDED"
        ) {
          tokenStore.clear();
          return null;
        }
        throw err;
      }
    })().finally(() => {
      restoring = null;
    });
  }
  return restoring;
}
