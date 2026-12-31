export default function Select({
  label,
  id,
  options = [],
  placeholder,
  className = "",
  ...props
}) {
  return (
    <label className={`ds-field ${className}`.trim()} htmlFor={id}>
      {label && <span className="ds-field__label">{label}</span>}
      <select id={id} className="ds-input" {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) =>
          typeof option === "string" ? (
            <option key={option} value={option}>
              {option}
            </option>
          ) : (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ),
        )}
      </select>
    </label>
  );
}
