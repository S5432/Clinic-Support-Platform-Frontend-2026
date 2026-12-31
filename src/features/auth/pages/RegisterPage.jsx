import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { register } from "../../../api/auth.js";
import { fieldErrors, isApiError, retryAfterOf } from "../../../api/errors.js";
import { useCountdown } from "../../../hooks/useCountdown.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import {
  NAME_MAX,
  compact,
  validateConfirm,
  validateEmail,
  validateName,
  validateNewPassword,
} from "../../../utils/validators.js";
import { formatDuration } from "../../../utils/format.js";
import {
  PasswordField,
  SelectField,
  TextField,
} from "../../../components/ui/Field.jsx";
import PasswordStrength from "../../../components/ui/PasswordStrength.jsx";
import Button from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import AuthHeading from "../../../components/ui/AuthHeading.jsx";
import { env } from "../../../config/env.js";

const LANGUAGES = [
  ["en", "English"],
  ["pt-BR", "Português (Brasil)"],
  ["de", "Deutsch"],
  ["nl", "Nederlands"],
  ["es", "Español"],
];

function browserTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  useDocumentTitle(t("auth.registerTitle", "Create account"));
  const navigate = useNavigate();
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    password: "",
    confirm: "",
    preferredLanguage: LANGUAGES.some(
      ([code]) => code === i18n.resolvedLanguage,
    )
      ? i18n.resolvedLanguage
      : env.DEFAULT_LOCALE,
    timezone: browserTimezone(),
    acceptPrivacyNotice: false,
    marketingOptIn: false,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const wait = useCountdown();
  const onChange = (name) => (e) =>
    setValues((v) => ({
      ...v,
      [name]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  async function onSubmit(e) {
    e.preventDefault();
    if (submitting || wait.active) return;
    const problems = compact({
      fullName:
        validateName(values.fullName) ||
        (!values.fullName.trim()
          ? t("auth.nameRequired", "Enter your full name.")
          : ""),
      email: validateEmail(values.email),
      password: validateNewPassword(values.password),
      confirm: validateConfirm(values.password, values.confirm),
      timezone: values.timezone.trim()
        ? ""
        : t("auth.timezoneRequired", "Enter your time zone."),
      privacy: values.acceptPrivacyNotice
        ? ""
        : t(
            "auth.privacyRequired",
            "You must accept the privacy notice to create an account.",
          ),
    });
    setErrors(problems);
    setFormError(null);
    if (Object.keys(problems).length) return;

    setSubmitting(true);
    try {
      await register({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        preferredLanguage: values.preferredLanguage,
        timezone: values.timezone.trim(),
        acceptPrivacyNotice: values.acceptPrivacyNotice,
        marketingOptIn: values.marketingOptIn,
      });
      navigate("/check-email", {
        replace: true,
        state: { email: values.email.trim().toLowerCase(), registered: true },
      });
    } catch (err) {
      const server = fieldErrors(err);
      if (isApiError(err) && err.code === "EMAIL_ALREADY_REGISTERED") {
        setErrors({
          email: t(
            "auth.emailAlreadyRegistered",
            "An account with this email already exists.",
          ),
        });
      } else if (Object.keys(server).length) {
        setErrors({
          email: server.email,
          password: server.password,
          fullName: server.full_name,
          timezone: server.timezone,
          privacy: server.accept_privacy_notice,
        });
      } else setFormError(err);
      if (
        isApiError(err) &&
        (err.code === "RATE_LIMIT_EXCEEDED" || err.status === 429)
      )
        wait.start(retryAfterOf(err) || env.RESEND_COOLDOWN_SECONDS);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <AuthHeading title={t("auth.registerTitle", "Create your account")}>
        {t(
          "auth.registerDescription",
          "Create a secure account to access your clinic services.",
        )}
      </AuthHeading>
      <ErrorAlert error={formError}>
        {wait.active && (
          <>
            {t("auth.tryAgainIn", "Try again in")}{" "}
            {formatDuration(wait.remaining)}.
          </>
        )}
      </ErrorAlert>
      <form className="form" onSubmit={onSubmit} noValidate>
        <TextField
          label={t("auth.fullName", "Full name")}
          name="name"
          autoComplete="name"
          maxLength={NAME_MAX}
          required
          value={values.fullName}
          onChange={onChange("fullName")}
          error={errors.fullName}
        />
        <TextField
          label={t("auth.email", "Email")}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          value={values.email}
          onChange={onChange("email")}
          error={errors.email}
        />
        {errors.email?.includes("already exists") && (
          <p className="field__aside">
            <Link to="/login" className="link">
              {t("auth.signInInstead", "Sign in instead")}
            </Link>
          </p>
        )}
        <div>
          <PasswordField
            label={t("auth.password", "Password")}
            name="new-password"
            autoComplete="new-password"
            required
            value={values.password}
            onChange={onChange("password")}
            error={errors.password}
            hint={t("auth.passwordHint", "Use 8–128 characters.")}
          />
          <PasswordStrength password={values.password} />
        </div>
        <PasswordField
          label={t("auth.confirmPassword", "Confirm password")}
          name="confirm-password"
          autoComplete="new-password"
          required
          value={values.confirm}
          onChange={onChange("confirm")}
          error={errors.confirm}
        />
        <SelectField
          label={t("auth.preferredLanguage", "Preferred language")}
          value={values.preferredLanguage}
          onChange={onChange("preferredLanguage")}
        >
          {LANGUAGES.map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </SelectField>
        <TextField
          label={t("auth.timezone", "Time zone")}
          name="timezone"
          autoComplete="off"
          required
          value={values.timezone}
          onChange={onChange("timezone")}
          error={errors.timezone}
          hint={t(
            "auth.timezoneHint",
            "Appointments and reminders use this time zone.",
          )}
        />
        <div className="auth-consent">
          <label className="auth-consent__item">
            <input
              type="checkbox"
              required
              checked={values.acceptPrivacyNotice}
              onChange={onChange("acceptPrivacyNotice")}
              aria-invalid={Boolean(errors.privacy)}
              aria-describedby={
                errors.privacy ? "privacy-consent-error" : undefined
              }
            />
            <span>
              {t(
                "auth.acceptPrivacy",
                "I have read and accept the privacy notice. This is required to create an account.",
              )}
            </span>
          </label>
          {errors.privacy && (
            <p id="privacy-consent-error" className="field__error">
              {errors.privacy}
            </p>
          )}
          <label className="auth-consent__item">
            <input
              type="checkbox"
              checked={values.marketingOptIn}
              onChange={onChange("marketingOptIn")}
            />
            <span>
              {t(
                "auth.marketingOptIn",
                "I would like to receive optional clinic updates and announcements.",
              )}
            </span>
          </label>
        </div>
        <Button type="submit" block loading={submitting} disabled={wait.active}>
          {wait.active
            ? `${t("auth.tryAgainIn", "Try again in")} ${formatDuration(wait.remaining)}`
            : t("auth.createAccount", "Create account")}
        </Button>
      </form>
      <p className="auth-switch">
        {t("auth.alreadyHaveAccount", "Already have an account?")}{" "}
        <Link to="/login" className="link">
          {t("auth.signIn", "Sign in")}
        </Link>
      </p>
    </>
  );
}
