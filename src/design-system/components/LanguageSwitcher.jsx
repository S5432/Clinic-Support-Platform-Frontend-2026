import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "pt-BR", label: "Português (Brasil)" },
  { code: "de", label: "Deutsch" },
  { code: "nl", label: "Nederlands" },
  { code: "es", label: "Español" },
];
export default function LanguageSwitcher({ compact = false }) {
  const { i18n, t } = useTranslation();
  return (
    <label
      className={`language-switcher ${compact ? "language-switcher--compact" : ""}`}
    >
      <Languages size={18} aria-hidden="true" />
      <span className="sr-only">{t("shell.language", "Language")}</span>
      <select
        aria-label={t("shell.language", "Language")}
        value={i18n.resolvedLanguage || "en"}
        onChange={(event) => void i18n.changeLanguage(event.target.value)}
      >
        {LANGUAGES.map((language) => (
          <option key={language.code} value={language.code}>
            {language.label}
          </option>
        ))}
      </select>
    </label>
  );
}
