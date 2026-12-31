import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import { FEATURES } from "../../config/features.js";
import { displayName } from "../../utils/format.js";
import Brand from "./Brand.jsx";
import Icon from "../ui/Icon.jsx";
import Avatar from "../ui/Avatar.jsx";
import Button from "../ui/Button.jsx";

const MAIN_NAV = [
  { to: "/", label: "Dashboard", icon: "grid", end: true },
  { to: "/account", label: "Account", icon: "user", end: true },
  { to: "/account/security", label: "Security", icon: "lock", end: true },
];
const ADMIN_NAV = [{ to: "/admin/users", label: "Users", icon: "users", end: false }];

function NavList({ items }) {
  return (
    <ul className="nav-list">
      {items.map((item) => (
        <li key={item.to}>
          <NavLink to={item.to} end={item.end} className={({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`}>
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export default function Sidebar({ open, onClose }) {
  const { user, isAdmin, signOut } = useAuth();

  return (
    <aside id="app-sidebar" className={`sidebar glass ${open ? "is-open" : ""}`} aria-label="Primary">
      <div className="sidebar__head">
        <Link to="/" aria-label="Dashboard">
          <Brand />
        </Link>
        <button type="button" className="icon-btn sidebar__close" onClick={onClose} aria-label="Close menu">
          <Icon name="x" size={19} />
        </button>
      </div>

      <nav className="sidebar__nav" aria-label="Main">
        <NavList items={MAIN_NAV} />
        {isAdmin && FEATURES.adminUsers && (
          <>
            <p className="sidebar__group">Administration</p>
            <NavList items={ADMIN_NAV} />
          </>
        )}
      </nav>

      <div className="sidebar__foot">
        <div className="sidebar__user">
          <Avatar user={user} size={38} />
          <div className="sidebar__user-text">
            <p className="sidebar__user-name">{displayName(user)}</p>
            <p className="sidebar__user-mail">{user?.email}</p>
          </div>
        </div>
        <Button variant="glass" size="sm" block icon={<Icon name="logout" size={16} />} onClick={signOut}>
          Sign out
        </Button>
      </div>
    </aside>
  );
}
