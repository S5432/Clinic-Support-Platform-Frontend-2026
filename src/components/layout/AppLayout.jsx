import { Suspense, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";
import Spinner from "../ui/Spinner.jsx";
import { useAuth } from "../../auth/AuthContext.jsx";
import {
  getActiveWorkspace,
  WORKSPACES,
} from "../../design-system/navigation/workspaces.js";

export default function AppLayout() {
  const [navOpen, setNavOpen] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { t } = useTranslation();
  const firstRender = useRef(true);
  const workspace = getActiveWorkspace(pathname, user);
  const mobileItems = WORKSPACES[workspace].items.slice(0, 4);
  useEffect(() => {
    setNavOpen(false);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname]);
  useEffect(() => {
    if (!navOpen) return undefined;
    const sidebar = document.getElementById("app-sidebar");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () =>
      [
        ...(sidebar?.querySelectorAll(
          "a[href],button:not([disabled]),select:not([disabled])",
        ) || []),
      ].filter((element) => element.getClientRects().length);
    focusable()[0]?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setNavOpen(false);
        document.querySelector(".topbar__menu")?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items.at(-1).focus();
      } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
        event.preventDefault();
        items[0].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      if (sidebar?.contains(document.activeElement))
        document.querySelector(".topbar__menu")?.focus();
    };
  }, [navOpen]);
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        {t("shell.skip", "Skip to content")}
      </a>
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      {navOpen && (
        <button
          className="scrim"
          type="button"
          aria-label={t("shell.closeNavigation", "Close navigation")}
          onClick={() => setNavOpen(false)}
        />
      )}
      <div className="app-main">
        <Topbar onMenu={() => setNavOpen(true)} navOpen={navOpen} />
        <main id="main" className="app-content" tabIndex={-1}>
          <Suspense
            fallback={
              <div className="page-loading">
                <Spinner size={26} label={t("common.loading", "Loading")} />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
        <nav
          className="mobile-tabbar glass glass--chrome"
          aria-label={t("shell.primaryNavigation", "Primary navigation")}
        >
          {mobileItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `mobile-tab ${isActive ? "is-active" : ""}`
                }
              >
                <Icon size={20} />
                <span>{t(item.labelKey)}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
