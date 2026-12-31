import { useAuth } from "../../auth/AuthContext.jsx";
import { displayName } from "../../utils/format.js";
import ThemeToggle from "./ThemeToggle.jsx";
import Icon from "../ui/Icon.jsx";
import Avatar from "../ui/Avatar.jsx";
import { Menu, MenuItem, MenuLabel, MenuSeparator } from "../ui/Menu.jsx";

export default function Topbar({ onMenu, navOpen }) {
  const { user, signOut } = useAuth();
  return (
    <div className="topbar">
      <button
        type="button"
        className="icon-btn topbar__menu"
        onClick={onMenu}
        aria-label="Open menu"
        aria-expanded={navOpen}
        aria-controls="app-sidebar"
      >
        <Icon name="menu" size={21} />
      </button>
      <div className="topbar__spacer" />
      <ThemeToggle />
      <Menu label="Account menu" triggerClassName="topbar__user" trigger={<Avatar user={user} size={34} />}>
        <MenuLabel>
          <strong>{displayName(user)}</strong>
          <span>{user?.email}</span>
        </MenuLabel>
        <MenuSeparator />
        <MenuItem to="/account" icon={<Icon name="user" size={17} />}>
          Account
        </MenuItem>
        <MenuItem to="/account/security" icon={<Icon name="lock" size={17} />}>
          Security
        </MenuItem>
        <MenuSeparator />
        <MenuItem onSelect={signOut} icon={<Icon name="logout" size={17} />}>
          Sign out
        </MenuItem>
      </Menu>
    </div>
  );
}
