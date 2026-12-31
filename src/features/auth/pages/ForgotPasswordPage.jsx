import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { forgotPassword } from "../../../api/auth.js";
import { env } from "../../../config/env.js";
import { retryAfterOf } from "../../../api/errors.js";
import { useCountdown } from "../../../hooks/useCountdown.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { validateEmail } from "../../../utils/validators.js";
import { formatDuration } from "../../../utils/format.js";
import { TextField } from "../../../components/ui/Field.jsx";
import Button from "../../../components/ui/Button.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import AuthHeading from "../../../components/ui/AuthHeading.jsx";

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("auth.forgotTitle", "Reset password"));
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const cooldown = useCountdown();

  async function onSubmit(e) {
    e.preventDefault();
    if (submitting || cooldown.active) return;
    const problem = validateEmail(email);
    setFieldError(problem);
    setError(null);
    if (problem) return;

    setSubmitting(true);
    try {
      await forgotPassword(email); // 202 for every address: never reveal whether the account exists
      setSentTo(email.trim());
      cooldown.start(env.RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(err);
      const wait = retryAfterOf(err);
      if (wait || err?.status === 429)
        cooldown.start(wait || env.RESEND_COOLDOWN_SECONDS);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <AuthHeading title={t("auth.forgotTitle", "Reset your password")}>
        {t(
          "auth.forgotDescription",
          "Enter your email and we’ll send you a link to choose a new password.",
        )}
      </AuthHeading>

      {sentTo && (
        <Alert tone="success" title={t("auth.checkInbox", "Check your inbox")}>
          {t("auth.forgotNeutral", "If an account exists for")}{" "}
          <strong>{sentTo}</strong>
          {t(
            "auth.forgotNeutralEnd",
            ", we sent a reset link. It works once and expires soon.",
          )}
        </Alert>
      )}
      <ErrorAlert error={error} />

      <form className="form" onSubmit={onSubmit} noValidate>
        <TextField
          label={t("auth.email", "Email")}
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldError}
        />
        <Button
          type="submit"
          block
          loading={submitting}
          disabled={cooldown.active}
        >
          {cooldown.active
            ? `${t("auth.resendIn", "Send again in")} ${formatDuration(cooldown.remaining)}`
            : sentTo
              ? t("auth.sendAgain", "Send again")
              : t("auth.sendResetLink", "Send reset link")}
        </Button>
      </form>

      <p className="auth-switch">
        <Link to="/login" className="link">
          {t("auth.backToSignIn", "Back to sign in")}
        </Link>
      </p>
    </>
  );
}
