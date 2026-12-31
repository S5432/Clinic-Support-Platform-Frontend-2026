export default function Switch({
  label,
  checked,
  onChange,
  disabled = false,
  name,
}) {
  return (
    <label className={`ds-switch ${disabled ? "is-disabled" : ""}`}>
      <input
        type="checkbox"
        role="switch"
        name={name}
        checked={checked}
        onChange={(event) => onChange?.(event.target.checked)}
        disabled={disabled}
      />
      <span className="ds-switch__track" aria-hidden="true">
        <span />
      </span>
      <span>{label}</span>
    </label>
  );
}
