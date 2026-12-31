import { useState } from "react";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { useToast } from "../../../context/ToastContext.jsx";
import { changePassword } from "../../../api/auth.js";
import { fieldErrors, isApiError, retryAfterOf } from "../../../api/errors.js";
import { useCountdown } from "../../../hooks/useCountdown.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { compact, validateConfirm, validateNewPassword, validateRequired } from "../../../utils/validators.js";
import { formatDuration } from "../../../utils/format.js";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import { PasswordField } from "../../../components/ui/Field.jsx";
import PasswordStrength from "../../../components/ui/PasswordStrength.jsx";
import Button from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import Icon from "../../../components/ui/Icon.jsx";

const EMPTY = { current: "", next: "", confirm: "" };

export default function SecurityPage() {
  useDocumentTitle("Security");
  const { signOutEverywhere } = useAuth();
  const toast = useToast();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const wait = useCountdown();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(null);

  const onChange = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    if (saving || wait.active) return;
    const problems = compact({
      current: validateRequired(values.current, "Enter your current password."),
      next: validateNewPassword(values.next) || (values.next === values.current ? "Choose a password different from your current one." : ""),
      confirm: validateConfirm(values.next, values.confirm),
    });
    setErrors(problems);
    setFormError(null);
    if (Object.keys(problems).length) return;

    setSaving(true);
    try {
      await changePassword(values.current, values.next); // stores the NEW token pair for this device
      setValues(EMPTY);
      toast.success("Password changed", "You were signed out on your other devices.");
    } catch (err) {
      // None of these mean "session expired": stay signed in and show the problem on the right field.
      const code = isApiError(err) ? err.code : "";
      const server = fieldErrors(err);
      if (code === "INVALID_CURRENT_PASSWORD") setErrors({ current: "Your current password is incorrect." });
      else if (code === "PASSWORD_UNCHANGED") setErrors({ next: "Choose a password different from your current one." });
      else if (server.new_password) setErrors({ next: server.new_password });
      else setFormError(err);
      const seconds = retryAfterOf(err);
      if (seconds) wait.start(seconds);
    } finally {
      setSaving(false);
    }
  }

  async function onSignOutEverywhere() {
    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOutEverywhere(); // the route guard then sends you to the sign-in page
    } catch (err) {
      setSignOutError(err);
      setSigningOut(false);
    }
  }

  return (
    <>
      <PageHeader title="Security" description="Keep your account protected and control where you’re signed in." />

      <div className="grid grid--2">
        <GlassCard title="Change password" description="Changing it signs you out on every other device.">
          <ErrorAlert error={formError}>{wait.active && <>Try again in {formatDuration(wait.remaining)}.</>}</ErrorAlert>
          <form className="form" onSubmit={onSubmit} noValidate>
            <PasswordField
              label="Current password"
              name="current-password"
              autoComplete="current-password"
              value={values.current}
              onChange={onChange("current")}
              error={errors.current}
            />
            <div>
              <PasswordField
                label="New password"
                name="new-password"
                autoComplete="new-password"
                value={values.next}
                onChange={onChange("next")}
                error={errors.next}
                hint="At least 8 characters."
              />
              <PasswordStrength password={values.next} />
            </div>
            <PasswordField
              label="Confirm new password"
              name="confirm-password"
              autoComplete="new-password"
              value={values.confirm}
              onChange={onChange("confirm")}
              error={errors.confirm}
            />
            <div className="form__actions">
              <Button type="submit" loading={saving} disabled={wait.active}>
                {wait.active ? `Try again in ${formatDuration(wait.remaining)}` : "Update password"}
              </Button>
            </div>
          </form>
        </GlassCard>

        <GlassCard title="Sessions" description="Lost a phone or used a shared computer? End every session at once.">
          <p className="muted">
            This signs you out on all devices, including this one. You’ll need to sign in again everywhere.
          </p>
          <div className="form__actions">
            <Button variant="danger" icon={<Icon name="logout" size={17} />} onClick={() => setConfirmOpen(true)}>
              Sign out everywhere
            </Button>
          </div>
        </GlassCard>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        dismissible={!signingOut}
        title="Sign out on all devices?"
        description="Every active session ends immediately, including this one."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)} disabled={signingOut}>
              Cancel
            </Button>
            <Button variant="danger" loading={signingOut} onClick={onSignOutEverywhere} data-autofocus>
              Sign out everywhere
            </Button>
          </>
        }
      >
        <ErrorAlert error={signOutError} />
      </Modal>
    </>
  );
}
