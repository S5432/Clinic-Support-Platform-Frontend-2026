import Badge from "../../../components/ui/Badge.jsx";

export function RoleBadges({ roles }) {
  return (
    <span className="chips">
      {roles.map((r) => (
        <Badge key={r} tone={r === "admin" ? "accent" : "neutral"}>
          {r}
        </Badge>
      ))}
    </span>
  );
}

export function StatusBadges({ user }) {
  return (
    <span className="chips">
      <Badge tone={user.is_active ? "success" : "danger"} dot>
        {user.is_active ? "Active" : "Inactive"}
      </Badge>
      <Badge tone={user.is_verified ? "info" : "warning"} dot>
        {user.is_verified ? "Verified" : "Unverified"}
      </Badge>
    </span>
  );
}
