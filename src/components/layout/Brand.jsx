import { env } from "../../config/env.js";
import CareLinguaMark from "../../design-system/brand/CareLinguaMark.jsx";

export default function Brand({ compact = false }) {
  return (
    <span className={`brand ${compact ? "brand--compact" : ""}`}>
      <CareLinguaMark size={36} className="brand__mark" />
      {!compact && (
        <span className="brand__name">{env.APP_NAME || "CareLingua"}</span>
      )}
    </span>
  );
}
