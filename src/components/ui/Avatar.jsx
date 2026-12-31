import { initials } from "../../utils/format.js";

export default function Avatar({ user, size = 36 }) {
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      aria-hidden="true"
    >
      {initials(user)}
    </span>
  );
}
