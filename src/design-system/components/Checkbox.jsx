export default function Checkbox({ label, className = "", ...props }) {
  return (
    <label className={`ds-check ${className}`.trim()}>
      <input type="checkbox" {...props} />
      <span className="ds-check__box" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
