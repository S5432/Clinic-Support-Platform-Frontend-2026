import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  previewInvitation,
  acceptInvitation,
} from "../../../api/invitations.js";
import { useUrlToken } from "../../../hooks/useUrlToken.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { PasswordField, TextField } from "../../../components/ui/Field.jsx";
import PasswordStrength from "../../../components/ui/PasswordStrength.jsx";
import AuthHeading from "../../../components/ui/AuthHeading.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import Spinner from "../../../components/ui/Spinner.jsx";
import Button from "../../../components/ui/Button.jsx";
import { ButtonLink } from "../../../components/ui/Button.jsx";
import Icon from "../../../components/ui/Icon.jsx";

export default function AcceptInvitationPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("invitation.title", "Accept your invitation"));
  const token = useUrlToken();
  const navigate = useNavigate();
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [loadError, setLoadError] = useState(null);
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    setLoading(true);
    previewInvitation(token)
      .then((result) => {
        if (!active) return;
        setPreview(result);
        setFullName(result.full_name || "");
      })
      .catch((error) => {
        if (active) setLoadError(error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function onSubmit(event) {
    event.preventDefault();
    if (submitting || !preview) return;
    if (password.length < 12 || password.length > 128) {
      setPasswordError(
        t(
          "invitation.passwordLength",
          "Use a password between 12 and 128 characters.",
        ),
      );
      return;
    }
    if (password !== confirmPassword) {
      setConfirmError(t("auth.passwordsDoNotMatch", "Passwords do not match."));
      return;
    }
    setPasswordError("");
    setConfirmError("");
    setFormError(null);
    setSubmitting(true);
    try {
      await acceptInvitation({ token, password, fullName });
      navigate("/login", {
        replace: true,
        state: {
          notice: t(
            "invitation.accepted",
            "Your account is ready. Sign in to continue.",
          ),
        },
      });
    } catch (error) {
      setFormError(error);
    } finally {
      setSubmitting(false);
    }
  }

  if (!token)
    return (
      <>
        <AuthHeading
          title={t("invitation.invalidTitle", "Invitation link is missing")}
          icon={<Icon name="alert" size={28} />}
        >
          {t(
            "invitation.invalidDescription",
            "Open the invitation link from the email you received.",
          )}
        </AuthHeading>
        <ButtonLink to="/login" block>
          {t("auth.backToSignIn", "Back to sign in")}
        </ButtonLink>
      </>
    );
  if (loading)
    return (
      <div className="auth-loading">
        <Spinner
          size={28}
          label={t("invitation.loading", "Checking invitation")}
        />
        <p className="auth-heading__text">
          {t("invitation.loading", "Checking invitation…")}
        </p>
      </div>
    );
  if (loadError || !preview)
    return (
      <>
        <AuthHeading
          title={t(
            "invitation.unavailableTitle",
            "This invitation is unavailable",
          )}
          icon={<Icon name="alert" size={28} />}
        >
          {t(
            "invitation.unavailableDescription",
            "The invitation may have expired, been revoked or already accepted. Contact your clinic administrator for a new invitation.",
          )}
        </AuthHeading>
        <ErrorAlert error={loadError} />
        <ButtonLink to="/login" block>
          {t("auth.backToSignIn", "Back to sign in")}
        </ButtonLink>
      </>
    );

  return (
    <>
      <AuthHeading
        title={t("invitation.title", "Accept your invitation")}
        icon={<Icon name="mail" size={28} />}
      >
        {t(
          "invitation.description",
          "Review the invitation details and create a secure password for your account.",
        )}
      </AuthHeading>
      <Alert
        tone="info"
        title={t("invitation.invitedAs", "You have been invited as {{role}}", {
          role: preview.role,
        })}
      >
        <dl className="details">
          <div>
            <dt>{t("account.email", "Email")}</dt>
            <dd>{preview.email}</dd>
          </div>
          {preview.full_name && (
            <div>
              <dt>{t("account.fullName", "Full name")}</dt>
              <dd>{preview.full_name}</dd>
            </div>
          )}
          <div>
            <dt>{t("invitation.expires", "Invitation expires")}</dt>
            <dd>{new Date(preview.expires_at).toLocaleString()}</dd>
          </div>
        </dl>
      </Alert>
      <ErrorAlert error={formError} />
      <form className="form" onSubmit={onSubmit} noValidate>
        <TextField
          label={t("account.fullName", "Full name")}
          name="full_name"
          autoComplete="name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
        />
        <div>
          <PasswordField
            label={t("auth.newPassword", "New password")}
            name="new-password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setPasswordError("");
              setConfirmError("");
            }}
            error={passwordError}
            hint={t(
              "invitation.passwordHint",
              "Use 12–128 characters for staff accounts.",
            )}
          />
          <PasswordStrength password={password} />
        </div>
        <PasswordField
          label={t("auth.confirmNewPassword", "Confirm new password")}
          name="confirm-password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            setConfirmError("");
          }}
          error={confirmError}
        />
        <Button
          type="submit"
          block
          loading={submitting}
          disabled={password.length < 12 || password !== confirmPassword}
        >
          {t("invitation.acceptButton", "Accept invitation")}
        </Button>
      </form>
    </>
  );
}
