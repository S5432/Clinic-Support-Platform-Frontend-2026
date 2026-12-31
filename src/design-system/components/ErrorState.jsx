import { useTranslation } from "react-i18next";
import { AlertTriangle } from "lucide-react";
export default function ErrorState({ title, description, onRetry }) {
  const { t } = useTranslation();
  return (
    <div className="ds-error" role="alert">
      <AlertTriangle size={24} />
      <h3>{title || t("common.loadError", "We couldn’t load this")}</h3>
      <p>
        {description ||
          t(
            "common.tryAgainDescription",
            "Check your connection and try again.",
          )}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          {t("common.retry", "Try again")}
        </button>
      )}
    </div>
  );
}
