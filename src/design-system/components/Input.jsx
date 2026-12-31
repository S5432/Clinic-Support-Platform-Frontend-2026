import { forwardRef } from "react";
const Input = forwardRef(function Input(
  { label, hint, error, id, className = "", ...props },
  ref,
) {
  const inputId = id || props.name;
  return (
    <label
      className={`ds-field ${error ? "has-error" : ""} ${className}`.trim()}
      htmlFor={inputId}
    >
      {label && <span className="ds-field__label">{label}</span>}
      <input
        ref={ref}
        id={inputId}
        className="ds-input"
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
        }
        {...props}
      />
      {error ? (
        <span id={`${inputId}-error`} className="ds-field__error">
          {error}
        </span>
      ) : hint ? (
        <span id={`${inputId}-hint`} className="ds-field__hint">
          {hint}
        </span>
      ) : null}
    </label>
  );
});
export default Input;
