import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { isApiError, retryAfterOf } from "../../../api/errors.js";
import { useCountdown } from "../../../hooks/useCountdown.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { formatDuration } from "../../../utils/format.js";
import {
  getUserWorkspaces,
  WORKSPACES,
} from "../../../design-system/navigation/workspaces.js";
import { env } from "../../../config/env.js";
import AuthHeading from "../../../components/ui/AuthHeading.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import Button from "../../../components/ui/Button.jsx";
import Icon from "../../../components/ui/Icon.jsx";

const EMPTY_CODE = ["", "", "", "", "", ""];

export default function MfaPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("auth.mfaTitle", "Verify it’s you"));
  const { mfaChallenge, verifyMfa, resendMfa, clearMfaChallenge } = useAuth();
  const navigate = useNavigate();
  const inputs = useRef([]);
  const [digits, setDigits] = useState(EMPTY_CODE);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [expiryReady, setExpiryReady] = useState(false);
  const {
    start: startResendWait,
    active: resendActive,
    remaining: resendRemaining,
  } = useCountdown();
  const {
    start: startVerifyWait,
    active: verifyActive,
    remaining: verifyRemaining,
  } = useCountdown();
  const { start: startExpiry, remaining: expiryRemaining } = useCountdown();

  useEffect(() => {
    if (mfaChallenge?.expires_in) {
      setExpiryReady(false);
      startExpiry(mfaChallenge.expires_in);
      startResendWait(env.RESEND_COOLDOWN_SECONDS);
      setExpiryReady(true);
    }
  }, [
    mfaChallenge?.mfa_token,
    mfaChallenge?.expires_in,
    startExpiry,
    startResendWait,
  ]);

  if (!mfaChallenge?.mfa_token) return <Navigate to="/login" replace />;

  const code = digits.join("");
  const challengeExpired = expiryReady && expiryRemaining <= 0;

  function updateDigit(index, raw) {
    const normalized = raw.replace(/\D/g, "").slice(0, 6 - index);
    if (normalized.length > 1) {
      setDigits((current) => {
        const next = [...current];
        normalized.split("").forEach((digit, offset) => {
          next[index + offset] = digit;
        });
        return next;
      });
      inputs.current[Math.min(index + normalized.length, 5)]?.focus();
      setError(null);
      return;
    }
    const nextValue = normalized;
    setDigits((current) => {
      const next = [...current];
      next[index] = nextValue;
      return next;
    });
    if (nextValue && index < 5) inputs.current[index + 1]?.focus();
    setError(null);
  }

  function onPaste(event) {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    setDigits([...pasted, ...Array(Math.max(0, 6 - pasted.length)).fill("")]);
    inputs.current[Math.min(pasted.length, 5)]?.focus();
    setError(null);
  }

  function onKeyDown(index, event) {
    if (event.key === "Backspace" && !digits[index] && index > 0)
      inputs.current[index - 1]?.focus();
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < 5) {
      event.preventDefault();
      inputs.current[index + 1]?.focus();
    }
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (submitting || verifyActive || code.length !== 6 || challengeExpired)
      return;
    setSubmitting(true);
    setError(null);
    try {
      const user = await verifyMfa(code);
      const workspace = getUserWorkspaces(user)[0] || "patient";
      navigate(WORKSPACES[workspace].base, { replace: true });
    } catch (err) {
      setError(err);
      if (isApiError(err) && err.code === "INVALID_MFA_CHALLENGE")
        clearMfaChallenge();
      const wait = retryAfterOf(err);
      if (wait || (isApiError(err) && err.status === 429))
        startVerifyWait(wait || env.RESEND_COOLDOWN_SECONDS);
    } finally {
      setSubmitting(false);
    }
  }

  async function onResend() {
    if (resending || resendActive || challengeExpired) return;
    setResending(true);
    setError(null);
    try {
      const renewed = await resendMfa();
      startExpiry(renewed.expires_in);
      setDigits(EMPTY_CODE);
      inputs.current[0]?.focus();
      startResendWait(env.RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(err);
      startResendWait(
        retryAfterOf(err) ||
          (isApiError(err) && err.status === 429
            ? env.RESEND_COOLDOWN_SECONDS
            : 0),
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <>
      <AuthHeading
        title={t("auth.mfaTitle", "Verify it’s you")}
        icon={<Icon name="shield" size={27} />}
      >
        {t(
          "auth.mfaDescription",
          "Enter the six-digit code we emailed to the address on your account.",
        )}
      </AuthHeading>
      <Alert tone="info">
        {t("auth.mfaExpiry", "This code expires in")}{" "}
        {formatDuration(expiryRemaining)}.
      </Alert>
      <ErrorAlert error={error} />
      {challengeExpired ? (
        <Alert
          tone="danger"
          title={t("auth.mfaExpired", "This sign-in code has expired.")}
        >
          {t("auth.mfaRestart", "Return to sign in and request a new code.")}
        </Alert>
      ) : null}
      <form className="form" onSubmit={onSubmit} noValidate>
        <div
          className="mfa-code"
          role="group"
          aria-label={t("auth.mfaCodeLabel", "Six-digit verification code")}
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(node) => {
                inputs.current[index] = node;
              }}
              className="mfa-code__digit"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              autoFocus={index === 0}
              maxLength={1}
              value={digit}
              aria-label={`${t("auth.codeDigit", "Code digit")} ${index + 1}`}
              onChange={(event) => updateDigit(index, event.target.value)}
              onPaste={onPaste}
              onKeyDown={(event) => onKeyDown(index, event)}
              disabled={challengeExpired || submitting}
            />
          ))}
        </div>
        <Button
          type="submit"
          block
          loading={submitting}
          disabled={code.length !== 6 || challengeExpired || verifyActive}
        >
          {verifyActive
            ? `${t("auth.tryAgainIn", "Try again in")} ${formatDuration(verifyRemaining)}`
            : t("auth.verifyCode", "Verify code")}
        </Button>
      </form>
      <div className="mfa-resend">
        <span>{t("auth.didNotReceiveCode", "Didn’t receive a code?")}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={onResend}
          loading={resending}
          disabled={resendActive || challengeExpired}
        >
          {resendActive
            ? `${t("auth.resendIn", "Resend in")} ${formatDuration(resendRemaining)}`
            : t("auth.resendCode", "Resend code")}
        </Button>
      </div>
      <p className="auth-switch">
        <button
          type="button"
          className="link-button"
          onClick={() => {
            clearMfaChallenge();
            navigate("/login", { replace: true });
          }}
        >
          {t("auth.backToSignIn", "Back to sign in")}
        </button>
      </p>
      <p className="auth-footnote">
        {t(
          "auth.mfaSecurityNote",
          "For your security, this verification challenge stays only in this browser session and is not saved to storage.",
        )}
      </p>
    </>
  );
}
