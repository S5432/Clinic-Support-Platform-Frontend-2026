import { Link, NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../auth/AuthContext.jsx";
import { displayName } from "../../utils/format.js";
import Brand from "./Brand.jsx";
import Avatar from "../ui/Avatar.jsx";
import Button from "../ui/Button.jsx";
import IconButton from "../../design-system/components/IconButton.jsx";
import {
  getActiveWorkspace,
  WORKSPACES,
} from "../../design-system/navigation/workspaces.js";
import {
  X,
  LogOut,
  UserRound as AccountIcon,
  ShieldCheck as SecurityIcon,
  Bell as BellIcon,
} from "lucide-react";

function NavList({ items, onNavigate }) {
  const { t } = useTranslation();
  return (
    <ul className="nav-list">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `nav-link ${isActive ? "is-active" : ""}`
              }
              title={t(item.labelKey)}
            >
              <Icon size={19} strokeWidth={1.75} aria-hidden="true" />
              <span>{t(item.labelKey)}</span>
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}

export default function Sidebar({ open, onClose }) {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const workspace = getActiveWorkspace(pathname, user);
  const config = WORKSPACES[workspace];
  return (
    <aside
      id="app-sidebar"
      className={`sidebar glass ${open ? "is-open" : ""}`}
      aria-label={t("shell.primaryNavigation", "Primary navigation")}
      role={open ? "dialog" : undefined}
      aria-modal={open ? "true" : undefined}
    >
      <div className="sidebar__head">
        <Link
          to={config.base}
          aria-label={t("shell.dashboardTitle", { workspace: "CareLingua" })}
        >
          <Brand />
        </Link>
        <IconButton
          icon={X}
          label={t("shell.closeMenu", "Close navigation menu")}
          className="sidebar__close"
          onClick={onClose}
        />
      </div>
      <nav
        className="sidebar__nav"
        aria-label={`${t(`workspace.${workspace}`, config.label)} navigation`}
      >
        <NavList items={config.items} onNavigate={onClose} />
        <p className="sidebar__group">{t("nav.account", "Account")}</p>
        <NavList
          items={
            workspace === "patient"
              ? [
                  {
                    to: "/account/security",
                    labelKey: "nav.security",
                    icon: SecurityIcon,
                    end: true,
                  },
                  {
                    to: "/app/profile/notifications",
                    labelKey: "nav.notificationPreferences",
                    icon: BellIcon,
                    end: true,
                  },
                ]
              : [
                  {
                    to: "/account",
                    labelKey: "nav.account",
                    icon: AccountIcon,
                    end: true,
                  },
                  {
                    to: "/account/security",
                    labelKey: "nav.security",
                    icon: SecurityIcon,
                    end: true,
                  },
                ]
          }
        />
      </nav>
      <div className="sidebar__foot">
        <div className="sidebar__user">
          <Avatar user={user} size={38} />
          <div className="sidebar__user-text">
            <p className="sidebar__user-name">{displayName(user)}</p>
            <p className="sidebar__user-mail">{user?.email}</p>
          </div>
        </div>
        <Button
          variant="glass"
          size="sm"
          block
          icon={<LogOut size={16} />}
          aria-label={t("shell.signOut", "Sign out")}
          onClick={signOut}
        >
          {t("shell.signOut", "Sign out")}
        </Button>
      </div>
    </aside>
  );
}
