import { Link } from "react-router-dom";
import Spinner from "./Spinner.jsx";

function classes({ variant, size, block, loading, className }) {
  return [
    "btn",
    `btn--${variant}`,
    size === "sm" && "btn--sm",
    block && "btn--block",
    loading && "is-loading",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export default function Button({
  variant = "primary", // primary | glass | ghost | danger
  size = "md",
  loading = false,
  block = false,
  icon,
  className = "",
  type = "button",
  disabled,
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={classes({ variant, size, block, loading, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner size={16} /> : icon}
      <span>{children}</span>
    </button>
  );
}

export function ButtonLink({
  to,
  variant = "primary",
  size = "md",
  block = false,
  icon,
  className = "",
  children,
  ...rest
}) {
  return (
    <Link
      to={to}
      className={classes({ variant, size, block, loading: false, className })}
      {...rest}
    >
      {icon}
      <span>{children}</span>
    </Link>
  );
}
