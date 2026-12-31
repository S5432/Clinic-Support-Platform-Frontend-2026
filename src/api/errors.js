import { ApiError } from "./client.js";

// Branch on error.code, never on the server's wording (see docs/FRONTEND_GUIDE.md, section 3.1).
const MESSAGES = {
  INVALID_CREDENTIALS: "Incorrect email or password.",
  EMAIL_NOT_VERIFIED: "Verify your email address before signing in.",
  ACCOUNT_DISABLED:
    "This account has been deactivated. Contact support to restore access.",
  TOO_MANY_LOGIN_ATTEMPTS:
    "Too many incorrect passwords. This account is locked for a while.",
  RATE_LIMIT_EXCEEDED: "Too many requests. Wait a moment and try again.",
  INVALID_TOKEN: "Your session has expired. Sign in again.",
  INVALID_REFRESH_TOKEN: "Your session has expired. Sign in again.",
  ACCESS_FORBIDDEN: "You don't have permission to do that.",
  EMAIL_ALREADY_REGISTERED: "An account with this email already exists.",
  INVALID_VERIFICATION_TOKEN:
    "This verification link has expired or was already used.",
  INVALID_PASSWORD_RESET_TOKEN:
    "This reset link has expired or was already used.",
  INVALID_MFA_CHALLENGE: "This sign-in challenge has expired. Start again.",
  INVALID_MFA_CODE: "That code is incorrect. Check your email and try again.",
  TOO_MANY_MFA_REQUESTS:
    "Too many verification code requests. Wait before trying again.",
  INVALID_CURRENT_PASSWORD: "Your current password is incorrect.",
  PASSWORD_UNCHANGED:
    "Your new password must be different from the current one.",
  TOO_MANY_PASSWORD_ATTEMPTS:
    "Too many incorrect attempts. Wait a moment before trying again.",
  MFA_REQUIRED_FOR_ROLE:
    "Multi-factor authentication is required for your role and cannot be disabled.",
  SESSION_NOT_FOUND: "That session is no longer active or could not be found.",
  INVALID_INVITATION:
    "This invitation has expired or is not valid. Contact your clinic administrator for a new one.",
  INVITATION_NOT_PENDING:
    "This invitation is no longer available. Contact your clinic administrator.",
  INVITATION_NOT_FOUND:
    "This invitation could not be found. Contact your clinic administrator.",
  USER_NOT_FOUND: "This user no longer exists.",
  SELF_ACTION_NOT_ALLOWED: "You can't do this to your own account.",
  LAST_ADMIN_PROTECTED: "At least one active admin must remain.",
  REQUEST_TOO_LARGE: "That request is too large.",
  EXTERNAL_SERVICE_UNAVAILABLE:
    "A required service is unavailable. Try again shortly.",
  SERVICE_UNAVAILABLE: "The service is unavailable. Try again shortly.",
  DATABASE_UNAVAILABLE: "The service is unavailable. Try again shortly.",
  INTERNAL_SERVER_ERROR: "Something went wrong on our side.",
  NETWORK_ERROR: "Can't reach the server. Check your connection and try again.",
  TIMEOUT: "The server took too long to respond. Try again.",
};

export function isApiError(err) {
  return err instanceof ApiError;
}

export function errorMessage(
  err,
  fallback = "Something went wrong. Try again.",
) {
  if (!isApiError(err)) return fallback;
  if (err.code === "VALIDATION_ERROR")
    return "Some fields need your attention.";
  return (
    MESSAGES[err.code] ??
    (err.status >= 500 ? MESSAGES.INTERNAL_SERVER_ERROR : fallback)
  );
}

/** Only 5xx / network problems are worth showing a support reference for. */
export function requestIdOf(err) {
  return isApiError(err) && (err.status >= 500 || err.status === 0)
    ? err.requestId
    : null;
}

export function retryAfterOf(err) {
  return isApiError(err) && err.retryAfter ? err.retryAfter : 0;
}

function prettyFieldMessage(detail, field) {
  if (detail.type === "missing") return "This field is required.";
  if (
    field === "email" &&
    (detail.type === "value_error" || /email/i.test(detail.message))
  ) {
    return "Enter a valid email address.";
  }
  return detail.message;
}

/** VALIDATION_ERROR details -> { fieldName: message } (location[1] is the field name). */
export function fieldErrors(err) {
  if (
    !isApiError(err) ||
    err.code !== "VALIDATION_ERROR" ||
    !Array.isArray(err.details)
  )
    return {};
  const out = {};
  for (const detail of err.details) {
    const loc = Array.isArray(detail.location) ? detail.location : [];
    const field = String(loc[loc.length - 1] ?? "");
    if (field && !(field in out))
      out[field] = prettyFieldMessage(detail, field);
  }
  return out;
}
