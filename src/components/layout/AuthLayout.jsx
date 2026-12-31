import { Suspense } from "react";
import { Link, Outlet } from "react-router-dom";
import { env } from "../../config/env.js";
import Brand from "./Brand.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import Icon from "../ui/Icon.jsx";
import Spinner from "../ui/Spinner.jsx";

const POINTS = [
  { icon: "logout", text: "Sign out of every device with one click." },
  { icon: "mail", text: "Every new account confirms its email address." },
  { icon: "shield", text: "Admins can pause someone’s access instantly." },
];

export function AuthShell({ children, wide = false }) {
  return (
    <div className="auth-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="auth-top">
        <Link to="/login" aria-label={`${env.APP_NAME} home`}>
          <Brand />
        </Link>
        <ThemeToggle />
      </header>
      <div className="auth-grid">
        <aside className="auth-aside" aria-label="About this app">
          <h2 className="auth-aside__title">Manage your account and your team’s access in one place.</h2>
          <ul className="auth-aside__list">
            {POINTS.map((p) => (
              <li key={p.text}>
                <Icon name={p.icon} size={20} />
                <span>{p.text}</span>
              </li>
            ))}
          </ul>
        </aside>
        <main id="main" className="auth-main" tabIndex={-1}>
          <div className={`glass auth-card ${wide ? "auth-card--wide" : ""}`}>{children}</div>
        </main>
      </div>
      <footer className="auth-foot">
        © {new Date().getFullYear()} {env.APP_NAME}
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
