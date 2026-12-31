import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { resendVerification } from "../../../api/auth.js";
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
import Icon from "../../../components/ui/Icon.jsx";

export default function CheckEmailPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("auth.checkEmailTitle", "Check your email"));
  const location = useLocation();
  const knownEmail = location.state?.email ?? "";
  const justRegistered = Boolean(location.state?.registered);

  const [email, setEmail] = useState(knownEmail);
  const [fieldError, setFieldError] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const cooldown = useCountdown();
  const { start: startCooldown } = cooldown;
  const started = useRef(false);

  // The verification email was just sent by the registration: don't offer "Resend" immediately.
  useEffect(() => {
    if (justRegistered && !started.current) {
      started.current = true;
      startCooldown(env.RESEND_COOLDOWN_SECONDS);
    }
  }, [justRegistered, startCooldown]);

  async function onResend(e) {
    e.preventDefault();
    if (sending || cooldown.active) return;
    const problem = validateEmail(email);
    setFieldError(problem);
    setError(null);
    if (problem) return;

    setSending(true);
    try {
      await resendVerification(email); // 202 for every address, known or not
      setSent(true);
      cooldown.start(env.RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setSent(false);
      setError(err);
      const wait = retryAfterOf(err);
      if (wait || err?.status === 429)
        startCooldown(wait || env.RESEND_COOLDOWN_SECONDS);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <AuthHeading
        title={t("auth.checkEmailTitle", "Check your email")}
        icon={<Icon name="mail" size={26} />}
      >
        {knownEmail ? (
          <>
            {justRegistered
              ? t("auth.verificationSentTo", "We sent a confirmation link to ")
              : t(
                  "auth.verificationPending",
                  "Your address isn’t verified yet. Open the link we sent to ",
                )}
            <strong>{knownEmail}</strong>.{" "}
            {t(
              "auth.verificationActivate",
              "Open it to activate your account.",
            )}
          </>
        ) : (
          t(
            "auth.checkEmailDescription",
            "Open the confirmation link we emailed you to activate your account. Didn’t get it? Request a new one below.",
          )
        )}
      </AuthHeading>

      {sent && (
        <Alert tone="success">
          {t(
            "auth.resendVerificationNeutral",
            "If that address has an unverified account, a new link is on its way. Check your spam folder too.",
          )}
        </Alert>
      )}
      <ErrorAlert error={error} />

      <form className="form" onSubmit={onResend} noValidate>
        {!knownEmail && (
          <TextField
            label={t("auth.email", "Email")}
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldError}
          />
        )}
        <Button
          type="submit"
          variant="glass"
          block
          loading={sending}
          disabled={cooldown.active}
        >
          {cooldown.active
            ? `${t("auth.resendAvailableIn", "Resend available in")} ${formatDuration(cooldown.remaining)}`
            : t("auth.resendVerification", "Resend verification email")}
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
