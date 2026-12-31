import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { resetPassword } from "../../../api/auth.js";
import { env } from "../../../config/env.js";
import { fieldErrors, isApiError, retryAfterOf } from "../../../api/errors.js";
import { useCountdown } from "../../../hooks/useCountdown.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { useUrlToken } from "../../../hooks/useUrlToken.js";
import {
  compact,
  validateConfirm,
  validateNewPassword,
} from "../../../utils/validators.js";
import { formatDuration } from "../../../utils/format.js";
import { PasswordField } from "../../../components/ui/Field.jsx";
import PasswordStrength from "../../../components/ui/PasswordStrength.jsx";
import Button, { ButtonLink } from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import AuthHeading from "../../../components/ui/AuthHeading.jsx";
import Icon from "../../../components/ui/Icon.jsx";

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("auth.resetTitle", "Choose a new password"));
  const token = useUrlToken();
  const navigate = useNavigate();
  const [values, setValues] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [tokenInvalid, setTokenInvalid] = useState(!token);
  const [submitting, setSubmitting] = useState(false);
  const wait = useCountdown();

  const onChange = (name) => (e) =>
    setValues((v) => ({ ...v, [name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    if (submitting || wait.active) return;
    const problems = compact({
      password: validateNewPassword(values.password),
      confirm: validateConfirm(values.password, values.confirm),
    });
    setErrors(problems);
    setFormError(null);
    if (Object.keys(problems).length) return;

    setSubmitting(true);
    try {
      await resetPassword(token, values.password);
      // The server signed out every session; there is no automatic login.
      navigate("/login", {
        replace: true,
        state: { notice: "Password updated. Sign in with your new password." },
      });
    } catch (err) {
      if (isApiError(err) && err.code === "INVALID_PASSWORD_RESET_TOKEN") {
        setTokenInvalid(true);
        return;
      }
      const server = fieldErrors(err);
      if (server.new_password)
        setErrors({ password: server.new_password }); // a rejected attempt does not burn the token
      else setFormError(err);
      const seconds = retryAfterOf(err);
      if (seconds || err?.status === 429)
        wait.start(seconds || env.RESEND_COOLDOWN_SECONDS);
    } finally {
      setSubmitting(false);
    }
  }

  if (tokenInvalid) {
    return (
      <>
        <AuthHeading
          title={t("auth.invalidResetTitle", "This link is no longer valid")}
          icon={<Icon name="alert" size={28} />}
        >
          {t(
            "auth.invalidResetDescription",
            "The reset link has expired or was already used. Request a new one to continue.",
          )}
        </AuthHeading>
        <ButtonLink to="/forgot-password" block>
          {t("auth.requestNewReset", "Request a new reset link")}
        </ButtonLink>
      </>
    );
  }

  return (
    <>
      <AuthHeading title={t("auth.resetTitle", "Choose a new password")}>
        {t(
          "auth.resetDescription",
          "You’ll be signed out everywhere and asked to sign in again.",
        )}
      </AuthHeading>
      <ErrorAlert error={formError}>
        {wait.active && <>Try again in {formatDuration(wait.remaining)}.</>}
      </ErrorAlert>

      <form className="form" onSubmit={onSubmit} noValidate>
        <div>
          <PasswordField
            label={t("auth.newPassword", "New password")}
            name="new-password"
            autoComplete="new-password"
            autoFocus
            value={values.password}
            onChange={onChange("password")}
            error={errors.password}
            hint={t("auth.passwordHint", "Use 8–128 characters.")}
          />
          <PasswordStrength password={values.password} />
        </div>
        <PasswordField
          label={t("auth.confirmNewPassword", "Confirm new password")}
          name="confirm-password"
          autoComplete="new-password"
          value={values.confirm}
          onChange={onChange("confirm")}
          error={errors.confirm}
        />
        <Button type="submit" block loading={submitting} disabled={wait.active}>
          {t("auth.updatePassword", "Update password")}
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
