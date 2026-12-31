export default function IconButton({
  icon: Icon,
  label,
  className = "",
  ...props
}) {
  return (
    <button
      type="button"
      className={`ds-icon-button ${className}`.trim()}
      aria-label={label}
      title={label}
      {...props}
    >
      {Icon ? <Icon size={20} strokeWidth={1.75} aria-hidden="true" /> : null}
    </button>
  );
}
