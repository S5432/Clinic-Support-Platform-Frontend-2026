import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { useToast } from "../../../context/ToastContext.jsx";
import {
  changePassword,
  confirmMfaEnable,
  disableMfa,
  startMfaEnable,
} from "../../../api/auth.js";
import { listSessions, revokeSession } from "../../../api/sessions.js";
import { fieldErrors, isApiError, retryAfterOf } from "../../../api/errors.js";
import { useCountdown } from "../../../hooks/useCountdown.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import {
  compact,
  validateConfirm,
  validateNewPassword,
  validateRequired,
} from "../../../utils/validators.js";
import { formatDateTime, formatDuration } from "../../../utils/format.js";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import { PasswordField, TextField } from "../../../components/ui/Field.jsx";
import PasswordStrength from "../../../components/ui/PasswordStrength.jsx";
import Button from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import Icon from "../../../components/ui/Icon.jsx";

const EMPTY_PASSWORDS = { current: "", next: "", confirm: "" };

function deviceLabel(session) {
  const agent = session.user_agent || "Unknown browser or device";
  return agent.length > 100 ? `${agent.slice(0, 97)}…` : agent;
}

export default function SecurityPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("security.title", "Security"));
  const { user, setUser, signOutEverywhere } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState(EMPTY_PASSWORDS);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const wait = useCountdown();
  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState(null);
  const [revokingId, setRevokingId] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(null);
  const [mfaPassword, setMfaPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaChallenge, setMfaChallenge] = useState(null);
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaError, setMfaError] = useState(null);

  const loadSessions = useCallback(async () => {
    setSessionsLoading(true);
    setSessionsError(null);
    try {
      const result = await listSessions();
      setSessions(Array.isArray(result) ? result : []);
    } catch (error) {
      setSessionsError(error);
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const onPasswordChange = (name) => (event) =>
    setValues((current) => ({ ...current, [name]: event.target.value }));

  async function onSubmitPassword(event) {
    event.preventDefault();
    if (saving || wait.active) return;
    const problems = compact({
      current: validateRequired(
        values.current,
        t("security.currentPasswordRequired", "Enter your current password."),
      ),
      next:
        validateNewPassword(values.next) ||
        (values.next === values.current
          ? t(
              "security.passwordDifferent",
              "Choose a password different from your current one.",
            )
          : ""),
      confirm: validateConfirm(values.next, values.confirm),
    });
    setErrors(problems);
    setFormError(null);
    if (Object.keys(problems).length) return;

    setSaving(true);
    try {
      await changePassword(values.current, values.next);
      setValues(EMPTY_PASSWORDS);
      toast.success(
        t("security.passwordChanged", "Password changed"),
        t(
          "security.otherSessionsEnded",
          "You were signed out on your other devices.",
        ),
      );
      await loadSessions();
    } catch (error) {
      const code = isApiError(error) ? error.code : "";
      const server = fieldErrors(error);
      if (code === "INVALID_CURRENT_PASSWORD")
        setErrors({
          current: t(
            "security.invalidCurrentPassword",
            "Your current password is incorrect.",
          ),
        });
      else if (code === "PASSWORD_UNCHANGED")
        setErrors({
          next: t(
            "security.passwordDifferent",
            "Choose a password different from your current one.",
          ),
        });
      else if (server.new_password) setErrors({ next: server.new_password });
      else setFormError(error);
      const seconds = retryAfterOf(error);
      if (seconds || (isApiError(error) && error.status === 429))
        wait.start(seconds || 60);
    } finally {
      setSaving(false);
    }
  }

  async function beginMfaEnable(event) {
    event.preventDefault();
    if (!mfaPassword || mfaBusy) return;
    setMfaBusy(true);
    setMfaError(null);
    try {
      const challenge = await startMfaEnable(mfaPassword);
      setMfaChallenge(challenge);
      setMfaCode("");
      setMfaPassword("");
      toast.success(
        t("security.mfaCodeSent", "Verification code sent"),
        t(
          "security.mfaCodeSentDescription",
          "Check the email address on your account.",
        ),
      );
    } catch (error) {
      setMfaError(error);
    } finally {
      setMfaBusy(false);
    }
  }

  async function confirmMfa(event) {
    event.preventDefault();
    if (!mfaChallenge?.mfa_token || !/^\d{6}$/.test(mfaCode) || mfaBusy) return;
    setMfaBusy(true);
    setMfaError(null);
    try {
      await confirmMfaEnable(mfaChallenge.mfa_token, mfaCode);
      setUser({ ...user, mfa_enabled: true });
      setMfaChallenge(null);
      setMfaCode("");
      toast.success(
        t("security.mfaEnabled", "Multi-factor authentication enabled"),
      );
    } catch (error) {
      setMfaError(error);
    } finally {
      setMfaBusy(false);
    }
  }

  async function turnMfaOff(event) {
    event.preventDefault();
    if (!mfaPassword || mfaBusy) return;
    setMfaBusy(true);
    setMfaError(null);
    try {
      await disableMfa(mfaPassword);
      setUser({ ...user, mfa_enabled: false });
      setMfaPassword("");
      toast.success(
        t("security.mfaDisabled", "Multi-factor authentication disabled"),
      );
    } catch (error) {
      setMfaError(error);
    } finally {
      setMfaBusy(false);
    }
  }

  async function onRevokeSession() {
    if (!selectedSession || revokingId) return;
    setRevokingId(selectedSession.id);
    try {
      await revokeSession(selectedSession.id);
      toast.success(t("security.sessionRevoked", "Session signed out"));
      setSelectedSession(null);
      await loadSessions();
    } catch (error) {
      setSessionsError(error);
    } finally {
      setRevokingId(null);
    }
  }

  async function onSignOutEverywhere() {
    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOutEverywhere();
    } catch (error) {
      setSignOutError(error);
      setSigningOut(false);
    }
  }

  return (
    <>
      <PageHeader
        title={t("security.title", "Security")}
        description={t(
          "security.description",
          "Protect your account and manage where you are signed in.",
        )}
      />
      <div className="grid grid--2">
        <GlassCard
          title={t("security.changePassword", "Change password")}
          description={t(
            "security.changePasswordDescription",
            "Changing your password signs out every other device. This device receives a fresh session.",
          )}
        >
          <ErrorAlert error={formError}>
            {wait.active && (
              <>
                {t("security.tryAgainIn", "Try again in")}{" "}
                {formatDuration(wait.remaining)}.
              </>
            )}
          </ErrorAlert>
          <form className="form" onSubmit={onSubmitPassword} noValidate>
            <PasswordField
              label={t("security.currentPassword", "Current password")}
              name="current-password"
              autoComplete="current-password"
              value={values.current}
              onChange={onPasswordChange("current")}
              error={errors.current}
            />
            <div>
              <PasswordField
                label={t("security.newPassword", "New password")}
                name="new-password"
                autoComplete="new-password"
                value={values.next}
                onChange={onPasswordChange("next")}
                error={errors.next}
                hint={t("security.passwordHint", "Use 8–128 characters.")}
              />
              <PasswordStrength password={values.next} />
            </div>
            <PasswordField
              label={t("security.confirmNewPassword", "Confirm new password")}
              name="confirm-password"
              autoComplete="new-password"
              value={values.confirm}
              onChange={onPasswordChange("confirm")}
              error={errors.confirm}
            />
            <div className="form__actions">
              <Button type="submit" loading={saving} disabled={wait.active}>
                {wait.active
                  ? `${t("security.tryAgainIn", "Try again in")} ${formatDuration(wait.remaining)}`
                  : t("security.updatePassword", "Update password")}
              </Button>
            </div>
          </form>
        </GlassCard>

        <GlassCard
          title={t("security.mfaTitle", "Multi-factor authentication")}
          description={t(
            "security.mfaDescription",
            "Add an email verification code to help protect sign-ins to your account.",
          )}
        >
          <Alert
            tone={user.mfa_enabled ? "success" : "info"}
            title={
              user.mfa_enabled
                ? t("security.mfaOn", "MFA is enabled")
                : t("security.mfaOff", "MFA is currently disabled")
            }
          >
            {user.mfa_enabled
              ? t(
                  "security.mfaOnDescription",
                  "A verification code is required when you sign in.",
                )
              : t(
                  "security.mfaOffDescription",
                  "You can enable an email verification code at any time.",
                )}
          </Alert>
          <ErrorAlert error={mfaError} />
          {mfaChallenge ? (
            <form className="form" onSubmit={confirmMfa} noValidate>
              <p className="muted">
                {t(
                  "security.enterMfaCode",
                  "Enter the six-digit code sent to your account email to finish enabling MFA.",
                )}
              </p>
              <TextField
                label={t("security.verificationCode", "Verification code")}
                name="mfa-enable-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={mfaCode}
                onChange={(event) =>
                  setMfaCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
              />
              <div className="form__actions">
                <Button
                  type="submit"
                  loading={mfaBusy}
                  disabled={!/^\d{6}$/.test(mfaCode)}
                >
                  {t("security.confirmEnableMfa", "Confirm and enable MFA")}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setMfaChallenge(null);
                    setMfaCode("");
                    setMfaError(null);
                  }}
                >
                  {t("common.cancel", "Cancel")}
                </Button>
              </div>
            </form>
          ) : user.mfa_enabled ? (
            <form className="form" onSubmit={turnMfaOff} noValidate>
              <PasswordField
                label={t("security.confirmPassword", "Confirm your password")}
                name="mfa-disable-password"
                autoComplete="current-password"
                value={mfaPassword}
                onChange={(event) => setMfaPassword(event.target.value)}
              />
              <Button
                type="submit"
                variant="danger"
                loading={mfaBusy}
                disabled={!mfaPassword}
              >
                {t("security.disableMfa", "Disable MFA")}
              </Button>
            </form>
          ) : (
            <form className="form" onSubmit={beginMfaEnable} noValidate>
              <PasswordField
                label={t("security.confirmPassword", "Confirm your password")}
                name="mfa-enable-password"
                autoComplete="current-password"
                value={mfaPassword}
                onChange={(event) => setMfaPassword(event.target.value)}
              />
              <Button type="submit" loading={mfaBusy} disabled={!mfaPassword}>
                {t("security.enableMfa", "Enable MFA")}
              </Button>
            </form>
          )}
        </GlassCard>
      </div>

      <GlassCard
        title={t("security.activeSessions", "Active sessions")}
        description={t(
          "security.activeSessionsDescription",
          "Review devices signed in to your account and end sessions you no longer recognise.",
        )}
        actions={
          <Button
            variant="ghost"
            size="sm"
            onClick={loadSessions}
            loading={sessionsLoading}
            icon={<Icon name="refresh" size={15} />}
          >
            {t("common.refresh", "Refresh")}
          </Button>
        }
      >
        <ErrorAlert error={sessionsError} />
        {sessionsLoading ? (
          <p className="muted" role="status">
            {t("common.loading", "Loading…")}
          </p>
        ) : sessions.length ? (
          <ul className="session-list">
            {sessions.map((session) => (
              <li className="session-list__item" key={session.id}>
                <div className="session-list__icon">
                  <Icon name="monitor" size={21} />
                </div>
                <div className="session-list__details">
                  <strong>{deviceLabel(session)}</strong>
                  <span>
                    {session.ip_address ||
                      t("security.ipUnavailable", "IP address unavailable")}
                  </span>
                  <span>
                    {t("security.lastUsed", "Last active")}:{" "}
                    {formatDateTime(session.last_used_at)}
                  </span>
                  <span>
                    {t("security.expires", "Expires")}:{" "}
                    {formatDateTime(session.expires_at)}
                  </span>
                </div>
                <div className="session-list__actions">
                  {session.is_current ? (
                    <Badge tone="success" dot>
                      {t("security.thisDevice", "This device")}
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setSelectedSession(session)}
                    >
                      {t("security.revoke", "Sign out")}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">
            {t("security.noSessions", "No active sessions were found.")}
          </p>
        )}
      </GlassCard>

      <GlassCard
        title={t("security.signOutEverywhere", "Sign out everywhere")}
        description={t(
          "security.signOutEverywhereDescription",
          "End every active session, including this device. You will need to sign in again.",
        )}
      >
        <Button
          variant="danger"
          icon={<Icon name="logout" size={17} />}
          onClick={() => setConfirmOpen(true)}
        >
          {t("security.signOutEverywhere", "Sign out everywhere")}
        </Button>
      </GlassCard>

      <Modal
        open={Boolean(selectedSession)}
        onClose={() => setSelectedSession(null)}
        title={t("security.revokeSessionTitle", "Sign out this device?")}
        description={selectedSession ? deviceLabel(selectedSession) : ""}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSelectedSession(null)}>
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              variant="danger"
              loading={Boolean(revokingId)}
              onClick={onRevokeSession}
            >
              {t("security.revoke", "Sign out")}
            </Button>
          </>
        }
      >
        <p>
          {t(
            "security.revokeSessionDescription",
            "This device will no longer be able to use this account session.",
          )}
        </p>
      </Modal>
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        dismissible={!signingOut}
        title={t(
          "security.signOutEverywhereConfirm",
          "Sign out on all devices?",
        )}
        description={t(
          "security.signOutEverywhereDescription",
          "End every active session, including this device. You will need to sign in again.",
        )}
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setConfirmOpen(false)}
              disabled={signingOut}
            >
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              variant="danger"
              loading={signingOut}
              onClick={onSignOutEverywhere}
            >
              {t("security.signOutEverywhere", "Sign out everywhere")}
            </Button>
          </>
        }
      >
        <ErrorAlert error={signOutError} />
      </Modal>
    </>
  );
}
