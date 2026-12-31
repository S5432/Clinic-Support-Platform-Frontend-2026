import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../../../api/auth.js";
import { fieldErrors, isApiError, retryAfterOf } from "../../../api/errors.js";
import { useCountdown } from "../../../hooks/useCountdown.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { NAME_MAX, compact, validateConfirm, validateEmail, validateName, validateNewPassword } from "../../../utils/validators.js";
import { formatDuration } from "../../../utils/format.js";
import { PasswordField, TextField } from "../../../components/ui/Field.jsx";
import PasswordStrength from "../../../components/ui/PasswordStrength.jsx";
import Button from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import AuthHeading from "../../../components/ui/AuthHeading.jsx";

export default function RegisterPage() {
  useDocumentTitle("Create account");
  const navigate = useNavigate();
  const [values, setValues] = useState({ fullName: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const wait = useCountdown();

  const onChange = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    if (submitting || wait.active) return;

    const problems = compact({
      fullName: validateName(values.fullName),
      email: validateEmail(values.email),
      password: validateNewPassword(values.password),
      confirm: validateConfirm(values.password, values.confirm),
    });
    setErrors(problems);
    setFormError(null);
    if (Object.keys(problems).length) return;

    setSubmitting(true);
    try {
      await register({ email: values.email, password: values.password, fullName: values.fullName });
      navigate("/check-email", { replace: true, state: { email: values.email.trim().toLowerCase(), registered: true } });
    } catch (err) {
      const server = fieldErrors(err); // keys are API field names
      if (isApiError(err) && err.code === "EMAIL_ALREADY_REGISTERED") {
        setErrors({ email: "An account with this email already exists." });
      } else if (Object.keys(server).length) {
        setErrors({ email: server.email, password: server.password, fullName: server.full_name });
      } else {
        setFormError(err);
      }
      if (isApiError(err) && (err.code === "RATE_LIMIT_EXCEEDED" || err.status === 429)) wait.start(retryAfterOf(err) || 30);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <AuthHeading title="Create your account">It takes a minute. We’ll email you a link to confirm your address.</AuthHeading>

      <ErrorAlert error={formError}>{wait.active && <>Try again in {formatDuration(wait.remaining)}.</>}</ErrorAlert>

      <form className="form" onSubmit={onSubmit} noValidate>
        <TextField
          label="Full name"
          optional
          name="name"
          autoComplete="name"
          maxLength={NAME_MAX + 20}
          value={values.fullName}
          onChange={onChange("fullName")}
          error={errors.fullName}
        />
        <TextField
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          onChange={onChange("email")}
          error={errors.email}
        />
        {errors.email?.includes("already exists") && (
          <p className="field__aside">
            <Link to="/login" className="link">
              Sign in instead
            </Link>
          </p>
        )}
        <div>
          <PasswordField
            label="Password"
            name="new-password"
            autoComplete="new-password"
            value={values.password}
            onChange={onChange("password")}
            error={errors.password}
            hint="At least 8 characters."
          />
          <PasswordStrength password={values.password} />
        </div>
        <PasswordField
          label="Confirm password"
          name="confirm-password"
          autoComplete="new-password"
          value={values.confirm}
          onChange={onChange("confirm")}
          error={errors.confirm}
        />
        <Button type="submit" block loading={submitting} disabled={wait.active}>
          {wait.active ? `Try again in ${formatDuration(wait.remaining)}` : "Create account"}
        </Button>
      </form>

      <p className="auth-switch">
        Already have an account?{" "}
        <Link to="/login" className="link">
          Sign in
        </Link>
      </p>
    </>
  );
}
