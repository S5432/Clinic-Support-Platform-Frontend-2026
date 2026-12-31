import { useEffect, useState } from "react";
import { verifyEmailOnce } from "../../../api/auth.js";
import { isApiError } from "../../../api/errors.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { useUrlToken } from "../../../hooks/useUrlToken.js";
import { ButtonLink } from "../../../components/ui/Button.jsx";
import Button from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import AuthHeading from "../../../components/ui/AuthHeading.jsx";
import Spinner from "../../../components/ui/Spinner.jsx";
import Icon from "../../../components/ui/Icon.jsx";

export default function VerifyEmailPage() {
  useDocumentTitle("Verify email");
  const token = useUrlToken();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: token ? "verifying" : "invalid" });

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    setState({ status: "verifying" });
    verifyEmailOnce(token)
      .then(() => active && setState({ status: "success" }))
      .catch((err) => {
        if (!active) return;
        const expired = isApiError(err) && (err.code === "INVALID_VERIFICATION_TOKEN" || err.code === "VALIDATION_ERROR");
        setState(expired ? { status: "invalid" } : { status: "error", error: err });
      });
    return () => {
      active = false;
    };
  }, [token, attempt]);

  if (state.status === "verifying") {
    return (
      <div className="auth-loading">
        <Spinner size={28} label="Verifying your email" />
        <p className="auth-heading__text">Verifying your email…</p>
      </div>
    );
  }

  if (state.status === "success") {
    return (
      <>
        <AuthHeading title="Email verified" icon={<Icon name="check-circle" size={28} />}>
          Your account is ready. You can sign in now.
        </AuthHeading>
        <ButtonLink to="/login" block>
          Continue to sign in
        </ButtonLink>
      </>
    );
  }

  if (state.status === "error") {
    return (
      <>
        <AuthHeading title="We couldn’t verify your email" />
        <ErrorAlert error={state.error} />
        <Button block onClick={() => setAttempt((n) => n + 1)}>
          Try again
        </Button>
      </>
    );
  }

  return (
    <>
      <AuthHeading title="This link is no longer valid" icon={<Icon name="alert" size={28} />}>
        The verification link has expired or was already used. Request a new one and we’ll email it right away.
      </AuthHeading>
      <ButtonLink to="/check-email" block>
        Resend verification email
      </ButtonLink>
      <p className="auth-switch">
        <ButtonLink to="/login" variant="ghost" size="sm">
          Back to sign in
        </ButtonLink>
      </p>
    </>
  );
}
