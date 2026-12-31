import { LoaderCircle } from "lucide-react";
export default function DsButton({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  children,
  ...props
}) {
  return (
    <button
      className={`ds-button ds-button--${variant} ds-button--${size} ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <LoaderCircle size={17} className="ds-spin" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
