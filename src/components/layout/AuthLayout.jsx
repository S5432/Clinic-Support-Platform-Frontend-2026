import { Suspense } from "react";
import { useTranslation } from "react-i18next";
import { Link, Outlet } from "react-router-dom";
import { env } from "../../config/env.js";
import Brand from "./Brand.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import LanguageSwitcher from "../../design-system/components/LanguageSwitcher.jsx";
import { CalendarCheck, Languages, ShieldCheck } from "lucide-react";
import Spinner from "../ui/Spinner.jsx";

export function AuthShell({ children, wide = false }) {
  const { t } = useTranslation();
  return (
    <div className="auth-shell auth-shell--clinic">
      <a className="skip-link" href="#main">
        {t("shell.skip", "Skip to content")}
      </a>
      <header className="auth-top">
        <Link to="/login" aria-label={`${env.APP_NAME || "CareLingua"} home`}>
          <Brand />
        </Link>
        <div className="auth-top__tools">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>
      <div className="auth-grid">
        <aside
          className="auth-aside"
          aria-label={t("shell.about", "About CareLingua")}
        >
          <div className="auth-illustration">
            <img
              src="/illustrations/care-conversation.svg"
              alt=""
              aria-hidden="true"
            />
          </div>
          <p className="eyebrow">{t("shell.authTagline")}</p>
          <h2 className="auth-aside__title">{t("shell.authTitle")}</h2>
          <p className="auth-aside__copy">{t("shell.authDescription")}</p>
          <ul className="auth-aside__list">
            <li>
              <ShieldCheck size={19} />
              <span>{t("shell.privacyLine")}</span>
            </li>
            <li>
              <Languages size={19} />
              <span>{t("shell.multilingualLine")}</span>
            </li>
            <li>
              <CalendarCheck size={19} />
              <span>{t("shell.appointmentsLine")}</span>
            </li>
          </ul>
        </aside>
        <main id="main" className="auth-main" tabIndex={-1}>
          <div className={`glass auth-card ${wide ? "auth-card--wide" : ""}`}>
            {children}
          </div>
        </main>
      </div>
      <footer className="auth-foot">
        © {new Date().getFullYear()} {env.APP_NAME || "CareLingua"}
      </footer>
    </div>
  );
}
export default function AuthLayout() {
  return (
    <AuthShell>
      <Suspense
        fallback={
          <div className="auth-loading">
            <Spinner size={24} label="Loading" />
          </div>
        }
      >
        <Outlet />
      </Suspense>
    </AuthShell>
  );
}
