import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useTranslation } from "react-i18next";

const iconMap = { success: CheckCircle2, error: AlertCircle, info: Info };

export default function Toast({ tone = "info", title, message, onDismiss }) {
  const Icon = iconMap[tone] || Info;
  const { t } = useTranslation();
  return (
    <div
      className={`ds-toast ds-toast--${tone}`}
      role={tone === "error" ? "alert" : "status"}
    >
      <Icon size={19} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        {message && <p>{message}</p>}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={t("common.dismiss", "Dismiss notification")}
      >
        <X size={17} />
      </button>
    </div>
  );
}
