import { env } from "../../config/env.js";

export default function Brand({ compact = false }) {
  return (
    <span className="brand">
      <svg className="brand__mark" viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
        <circle cx="20" cy="20" r="14" fill="none" strokeWidth="4" style={{ stroke: "var(--accent-to)" }} />
        <circle cx="20" cy="20" r="5" style={{ fill: "var(--ink)" }} />
      </svg>
      {!compact && <span className="brand__name">{env.APP_NAME}</span>}
    </span>
  );
}
