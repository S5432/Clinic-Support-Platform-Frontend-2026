import { passwordStrength } from "../../utils/validators.js";

export default function PasswordStrength({ password }) {
  const { score, label } = passwordStrength(password);
  if (!password) return null;
  return (
    <div className="strength" aria-live="polite">
      <div className="strength__bars" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className={n <= score ? `is-on is-level-${score}` : ""}
          />
        ))}
      </div>
      <span className="strength__label">Strength: {label}</span>
    </div>
  );
}
