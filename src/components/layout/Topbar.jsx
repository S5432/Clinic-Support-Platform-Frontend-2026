import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Bell, Menu as MenuIcon, Search } from "lucide-react";
import { useAuth } from "../../auth/AuthContext.jsx";
import { displayName, initials } from "../../utils/format.js";
import ThemeToggle from "./ThemeToggle.jsx";
import Avatar from "../ui/Avatar.jsx";
import { Menu, MenuItem, MenuLabel, MenuSeparator } from "../ui/Menu.jsx";
import LanguageSwitcher from "../../design-system/components/LanguageSwitcher.jsx";
import IconButton from "../../design-system/components/IconButton.jsx";
import WorkspaceSwitcher from "../../design-system/navigation/WorkspaceSwitcher.jsx";
import {
  getActiveWorkspace,
  WORKSPACES,
} from "../../design-system/navigation/workspaces.js";

export default function Topbar({ onMenu, navOpen }) {
  const { user, signOut } = useAuth();
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const workspace = getActiveWorkspace(pathname, user);
  const config = WORKSPACES[workspace];
  const active =
    config.items.find((item) => item.to === pathname) ||
    [...config.items]
      .reverse()
      .find(
        (item) => pathname.startsWith(`${item.to}/`) || pathname === item.to,
      );
  const title =
    pathname === "/account/security"
      ? t("nav.security", "Security")
      : active
        ? t(active.labelKey)
        : pathname === "/account"
          ? t("nav.account", "Account")
          : t("nav.dashboard", "Dashboard");
  return (
    <header className="topbar glass glass--chrome">
      <button
        type="button"
        className="icon-btn topbar__menu"
        onClick={onMenu}
        aria-label={t("shell.openMenu", "Open navigation menu")}
        aria-expanded={navOpen}
        aria-controls="app-sidebar"
      >
        <MenuIcon size={21} />
      </button>
      <div className="topbar__heading">
        <span className="topbar__eyebrow">
          {t(`workspace.${workspace}`, config.label)}
        </span>
        <strong>{title}</strong>
      </div>
      <div className="topbar__spacer" />
      <WorkspaceSwitcher active={workspace} hideSingle />
      <button
        type="button"
        className="topbar__search"
        aria-label={`${t("shell.search", "Search")} ⌘ K`}
        disabled
      >
        <Search size={17} />
        <span>{t("shell.search", "Search")}</span>
        <kbd>⌘ K</kbd>
      </button>
      <LanguageSwitcher compact />
      <ThemeToggle />
      <IconButton
        icon={Bell}
        label={t("shell.notifications", "Notifications")}
        className="topbar__notification"
        disabled
      />
      <Menu
        label={`${initials(user)} ${t("shell.accountMenu", "Account menu")}`}
        triggerClassName="topbar__user"
        trigger={<Avatar user={user} size={34} />}
      >
        <MenuLabel>
          <strong>{displayName(user)}</strong>
          <span>{user?.email}</span>
        </MenuLabel>
        <MenuSeparator />
        <MenuItem to="/account">{t("nav.account", "Account")}</MenuItem>
        <MenuItem to="/account/security">
          {t("nav.security", "Security")}
        </MenuItem>
        <MenuSeparator />
        <MenuItem onSelect={signOut}>{t("shell.signOut", "Sign out")}</MenuItem>
      </Menu>
    </header>
  );
}
