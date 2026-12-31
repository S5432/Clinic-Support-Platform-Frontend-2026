// Client-side checks mirror the server rules (docs/FRONTEND_GUIDE.md section 1). The server stays the authority.
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const NAME_MAX = 120;
export const INVITATION_PASSWORD_MIN = 12;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value) {
  const v = value.trim();
  if (!v) return "Enter your email address.";
  if (v.length > 320 || !EMAIL_RE.test(v))
    return "Enter a valid email address.";
  return "";
}

export function validateNewPassword(value) {
  if (!value) return "Enter a password.";
  if (value.length < PASSWORD_MIN)
    return `Use at least ${PASSWORD_MIN} characters.`;
  if (value.length > PASSWORD_MAX)
    return `Use ${PASSWORD_MAX} characters or fewer.`;
  return "";
}

export function validateRequired(value, message) {
  return value ? "" : message;
}

export function validateConfirm(password, confirm) {
  if (!confirm) return "Re-enter the password to confirm it.";
  if (password !== confirm) return "Passwords don't match.";
  return "";
}

export function validateName(value) {
  return value.trim().length > NAME_MAX
    ? `Use ${NAME_MAX} characters or fewer.`
    : "";
}

/** Drop empty messages: the result is empty when the form is valid. */
export function compact(errors) {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => Boolean(message)),
  );
}

/** UI hint only - the server only enforces the length rule. */
export function passwordStrength(password) {
  if (!password) return { score: 0, label: "" };
  if (password.length < PASSWORD_MIN) return { score: 1, label: "Too short" };
  let score = 1;
  if (password.length >= 12) score += 1;
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) =>
    re.test(password),
  ).length;
  if (classes >= 3) score += 1;
  if (password.length >= 16 && classes >= 3) score += 1;
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  return { score: Math.min(score, 4), label: labels[Math.min(score, 4)] };
}
