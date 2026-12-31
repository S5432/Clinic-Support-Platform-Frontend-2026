import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { verifyEmailOnce } from "../../../api/auth.js";
import { isApiError, retryAfterOf } from "../../../api/errors.js";
import { useCountdown } from "../../../hooks/useCountdown.js";
import { formatDuration } from "../../../utils/format.js";
import { env } from "../../../config/env.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { useUrlToken } from "../../../hooks/useUrlToken.js";
import { ButtonLink } from "../../../components/ui/Button.jsx";
import Button from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import AuthHeading from "../../../components/ui/AuthHeading.jsx";
import Spinner from "../../../components/ui/Spinner.jsx";
import Icon from "../../../components/ui/Icon.jsx";

export default function VerifyEmailPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("auth.verifyEmailTitle", "Verify email"));
  const token = useUrlToken();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({
    status: token ? "verifying" : "invalid",
  });
  const {
    start: startWait,
    active: waitActive,
    remaining: waitRemaining,
  } = useCountdown();

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    setState({ status: "verifying" });
    verifyEmailOnce(token)
      .then(() => active && setState({ status: "success" }))
      .catch((err) => {
        if (!active) return;
        const expired =
          isApiError(err) &&
          (err.code === "INVALID_VERIFICATION_TOKEN" ||
            err.code === "VALIDATION_ERROR");
        setState(
          expired ? { status: "invalid" } : { status: "error", error: err },
        );
        const seconds = retryAfterOf(err);
        if (seconds || (isApiError(err) && err.status === 429))
          startWait(seconds || env.RESEND_COOLDOWN_SECONDS);
      });
    return () => {
      active = false;
    };
  }, [token, attempt, startWait]);

  if (state.status === "verifying") {
    return (
      <div className="auth-loading">
        <Spinner
          size={28}
          label={t("auth.verifyingEmail", "Verifying your email")}
        />
        <p className="auth-heading__text">
          {t("auth.verifyingEmailEllipsis", "Verifying your email…")}
        </p>
      </div>
    );
  }

  if (state.status === "success") {
    return (
      <>
        <AuthHeading
          title={t("auth.emailVerified", "Email verified")}
          icon={<Icon name="check-circle" size={28} />}
        >
          {t(
            "auth.emailVerifiedDescription",
            "Your account is ready. You can sign in now.",
          )}
        </AuthHeading>
        <ButtonLink to="/login" block>
          {t("auth.continueSignIn", "Continue to sign in")}
        </ButtonLink>
      </>
    );
  }

  if (state.status === "error") {
    return (
      <>
        <AuthHeading
          title={t("auth.verifyFailed", "We couldn’t verify your email")}
        />
        <ErrorAlert error={state.error} />
        <Button
          block
          disabled={waitActive}
          onClick={() => setAttempt((n) => n + 1)}
        >
          {waitActive
            ? `${t("auth.tryAgainIn", "Try again in")} ${formatDuration(waitRemaining)}`
            : t("common.retry", "Try again")}
        </Button>
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title={t(
          "auth.invalidVerificationTitle",
          "This link is no longer valid",
        )}
        icon={<Icon name="alert" size={28} />}
      >
        {t(
          "auth.invalidVerificationDescription",
          "The verification link has expired or was already used. Request a new one and we’ll email it right away.",
        )}
      </AuthHeading>
      <ButtonLink to="/check-email" block>
        {t("auth.resendVerification", "Resend verification email")}
      </ButtonLink>
      <p className="auth-switch">
        <ButtonLink to="/login" variant="ghost" size="sm">
          {t("auth.backToSignIn", "Back to sign in")}
        </ButtonLink>
      </p>
    </>
  );
}
