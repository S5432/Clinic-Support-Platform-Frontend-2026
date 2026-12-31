import Icon from "../../../components/ui/Icon.jsx";
import { Menu, MenuItem, MenuSeparator } from "../../../components/ui/Menu.jsx";
import { displayName } from "../../../utils/format.js";

export default function UserMenu({ user, isSelf, onAction }) {
  const blocked = isSelf ? "You can’t do this to your own account." : undefined;
  return (
    <Menu
      label={`Actions for ${displayName(user)}`}
      trigger={<Icon name="dots" size={20} />}
    >
      <MenuItem
        to={`/admin/users/${user.id}`}
        icon={<Icon name="user" size={17} />}
      >
        View details
      </MenuItem>
      <MenuSeparator />
      {user.is_active ? (
        <MenuItem
          tone="danger"
          disabled={isSelf}
          title={blocked}
          icon={<Icon name="ban" size={17} />}
          onSelect={() => onAction("deactivate", user)}
        >
          Deactivate
        </MenuItem>
      ) : (
        <MenuItem
          icon={<Icon name="user-check" size={17} />}
          onSelect={() => onAction("activate", user)}
        >
          Reactivate
        </MenuItem>
      )}
      <MenuItem
        tone="danger"
        disabled={isSelf}
        title={blocked}
        icon={<Icon name="trash" size={17} />}
        onSelect={() => onAction("delete", user)}
      >
        Delete…
      </MenuItem>
    </Menu>
  );
}
