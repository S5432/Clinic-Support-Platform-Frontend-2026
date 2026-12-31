import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { env } from "../../../config/env.js";
import {
  errorMessage,
  fieldErrors,
  isApiError,
  requestIdOf,
  retryAfterOf,
} from "../../../api/errors.js";
import { useCountdown } from "../../../hooks/useCountdown.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import {
  compact,
  validateEmail,
  validateRequired,
} from "../../../utils/validators.js";
import { formatDuration } from "../../../utils/format.js";
import { PasswordField, TextField } from "../../../components/ui/Field.jsx";
import Button from "../../../components/ui/Button.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import AuthHeading from "../../../components/ui/AuthHeading.jsx";

export default function LoginPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("auth.signIn", "Sign in"));
  const { login, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const lock = useCountdown();

  const notice = location.state?.notice;
  const onChange = (name) => (e) =>
    setValues((v) => ({ ...v, [name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    if (submitting || lock.active) return;

    const problems = compact({
      email: validateEmail(values.email),
      password: validateRequired(values.password, "Enter your password."),
    });
    setErrors(problems);
    setFormError(null);
    if (Object.keys(problems).length) return;

    setSubmitting(true);
    try {
      const result = await login(values.email, values.password);
      if (result.mfaRequired) {
        navigate("/mfa", { replace: true });
        return;
      }
      // GuestOnly sees the new session and redirects to `next` (validated) or the dashboard.
    } catch (err) {
      if (isApiError(err) && err.code === "EMAIL_NOT_VERIFIED") {
        navigate("/check-email", { state: { email: values.email.trim() } });
        return;
      }
      setErrors(fieldErrors(err));
      setFormError(err);
      if (
        isApiError(err) &&
        (err.code === "TOO_MANY_LOGIN_ATTEMPTS" ||
          err.code === "TOO_MANY_MFA_REQUESTS" ||
          err.code === "RATE_LIMIT_EXCEEDED")
      ) {
        lock.start(retryAfterOf(err) || env.RESEND_COOLDOWN_SECONDS);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const code = isApiError(formError) ? formError.code : null;
  const showFormError = formError && code !== "VALIDATION_ERROR";

  return (
    <>
      <AuthHeading title={t("auth.signIn", "Sign in")}>
        {t(
          "auth.loginDescription",
          "Welcome back. Enter your details to continue.",
        )}
      </AuthHeading>

      {notice && <Alert tone="success">{notice}</Alert>}
      {sessionExpired && !notice && (
        <Alert tone="info">
          Your session expired. Sign in again to continue.
        </Alert>
      )}

      {showFormError && (
        <Alert
          tone="danger"
          title={errorMessage(formError)}
          reference={requestIdOf(formError)}
          action={
            code === "TOO_MANY_LOGIN_ATTEMPTS" ? (
              <Link to="/forgot-password">Reset your password</Link>
            ) : code === "ACCOUNT_DISABLED" && env.SUPPORT_EMAIL ? (
              <a href={`mailto:${env.SUPPORT_EMAIL}`}>Contact support</a>
            ) : null
          }
        >
          {lock.active && <>Try again in {formatDuration(lock.remaining)}.</>}
        </Alert>
      )}

      <form className="form" onSubmit={onSubmit} noValidate>
        <TextField
          label={t("auth.email", "Email")}
          type="email"
          name="email"
          autoComplete="username"
          inputMode="email"
          autoFocus
          value={values.email}
          onChange={onChange("email")}
          error={errors.email}
        />
        <PasswordField
          label={t("auth.password", "Password")}
          name="password"
          autoComplete="current-password"
          value={values.password}
          onChange={onChange("password")}
          error={errors.password}
        />
        <div className="form__row form__row--end">
          <Link to="/forgot-password" className="link">
            {t("auth.forgotPassword", "Forgot password?")}
          </Link>
        </div>
        <Button type="submit" block loading={submitting} disabled={lock.active}>
          {lock.active
            ? `${t("auth.tryAgainIn", "Try again in")} ${formatDuration(lock.remaining)}`
            : t("auth.signIn", "Sign in")}
        </Button>
      </form>

      <p className="auth-switch">
        {t("auth.newHere", "New here?")}{" "}
        <Link to="/register" className="link">
          {t("auth.createAccount", "Create an account")}
        </Link>
      </p>
    </>
  );
}
