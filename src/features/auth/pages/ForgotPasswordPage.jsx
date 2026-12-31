import { useState } from "react";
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
  useDocumentTitle("Reset password");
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
      if (wait) cooldown.start(wait);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <AuthHeading title="Reset your password">Enter your email and we’ll send you a link to choose a new password.</AuthHeading>

      {sentTo && (
        <Alert tone="success" title="Check your inbox">
          If an account exists for <strong>{sentTo}</strong>, we sent a reset link. It works once and expires soon.
        </Alert>
      )}
      <ErrorAlert error={error} />

      <form className="form" onSubmit={onSubmit} noValidate>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldError}
        />
        <Button type="submit" block loading={submitting} disabled={cooldown.active}>
          {cooldown.active ? `Send again in ${formatDuration(cooldown.remaining)}` : sentTo ? "Send again" : "Send reset link"}
        </Button>
      </form>

      <p className="auth-switch">
        <Link to="/login" className="link">
          Back to sign in
        </Link>
      </p>
    </>
  );
}
