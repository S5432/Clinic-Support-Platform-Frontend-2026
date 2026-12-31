import { useId, useState } from "react";
import Icon from "./Icon.jsx";

export function TextField({
  label,
  error,
  hint,
  optional = false,
  trailing,
  className = "",
  ...input
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [error && errorId, !error && hint && hintId].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className={`field ${error ? "has-error" : ""} ${className}`.trim()}>
      <label htmlFor={id} className="field__label">
        {label}
        {optional && <span className="field__optional"> (optional)</span>}
      </label>
      <div className="field__control">
        <input
          id={id}
          className={`input ${trailing ? "input--trailing" : ""}`.trim()}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...input}
        />
        {trailing}
      </div>
      {error ? (
        <p id={errorId} className="field__error">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="field__hint">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          className="field__toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          <Icon name={visible ? "eye-off" : "eye"} size={18} />
        </button>
      }
    />
  );
}

export function SelectField({ label, className = "", children, ...select }) {
  const id = useId();
  return (
    <div className={`field ${className}`.trim()}>
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      <div className="field__control">
        <select id={id} className="input input--select" {...select}>
          {children}
        </select>
        <Icon name="chevron-down" size={16} className="field__chevron" />
      </div>
    </div>
  );
}
