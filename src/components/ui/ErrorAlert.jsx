import Alert from "./Alert.jsx";
import { errorMessage, requestIdOf } from "../../api/errors.js";

/** Shows an API / network error in plain language. Server wording is never displayed - only our own copy by error.code. */
export default function ErrorAlert({
  error,
  title,
  action,
  children,
  className,
}) {
  if (!error) return null;
  return (
    <Alert
      tone="danger"
      title={title ?? errorMessage(error)}
      action={action}
      reference={requestIdOf(error)}
      className={className}
    >
      {children}
    </Alert>
  );
}
