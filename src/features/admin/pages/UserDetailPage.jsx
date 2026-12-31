import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { getUser } from "../../../api/adminUsers.js";
import { isApiError } from "../../../api/errors.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import {
  displayName,
  formatDateTime,
  formatRelative,
} from "../../../utils/format.js";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import Button, { ButtonLink } from "../../../components/ui/Button.jsx";
import Avatar from "../../../components/ui/Avatar.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import Skeleton from "../../../components/ui/Skeleton.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import Icon from "../../../components/ui/Icon.jsx";
import { adminKeys } from "../queries.js";
import { RoleBadges, StatusBadges } from "../components/UserBadges.jsx";
import UserActionDialogs from "../components/UserActionDialogs.jsx";

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: me } = useAuth();
  const [pending, setPending] = useState(null);

  const query = useQuery({
    queryKey: adminKeys.detail(id),
    queryFn: ({ signal }) => getUser(id, signal),
    retry: (count, err) =>
      !(isApiError(err) && err.status < 500 && err.status > 0) && count < 2,
  });
  const user = query.data;
  useDocumentTitle(user ? displayName(user) : "User");

  const back = { to: "/admin/users", label: "All users" };

  if (query.isPending) {
    return (
      <>
        <PageHeader title="Loading…" back={back} />
        <GlassCard>
          <div className="stack">
            <Skeleton width={220} height={22} />
            <Skeleton width={320} />
            <Skeleton width={180} />
          </div>
        </GlassCard>
      </>
    );
  }

  if (query.isError) {
    const gone =
      isApiError(query.error) &&
      ["USER_NOT_FOUND", "VALIDATION_ERROR"].includes(query.error.code);
    return (
      <>
        <PageHeader title="User" back={back} />
        <GlassCard>
          {gone ? (
            <EmptyState
              icon="user"
              title="User not found"
              action={<ButtonLink to="/admin/users">Back to users</ButtonLink>}
            >
              This user may have been deleted.
            </EmptyState>
          ) : (
            <ErrorAlert
              error={query.error}
              action={
                <Button
                  size="sm"
                  variant="glass"
                  onClick={() => query.refetch()}
                >
                  Try again
                </Button>
              }
            />
          )}
        </GlassCard>
      </>
    );
  }

  const isSelf = user.id === me.id;

  return (
    <>
      <PageHeader
        title={displayName(user)}
        description={user.email}
        back={back}
        actions={
          user.is_active ? (
            <Button
              variant="danger"
              icon={<Icon name="ban" size={17} />}
              disabled={isSelf}
              onClick={() => setPending({ type: "deactivate", user })}
            >
              Deactivate
            </Button>
          ) : (
            <Button
              icon={<Icon name="user-check" size={17} />}
              onClick={() => setPending({ type: "activate", user })}
            >
              Reactivate
            </Button>
          )
        }
      />

      {isSelf && (
        <Alert tone="info">
          This is your own account. You can’t deactivate or delete yourself.
        </Alert>
      )}
      {!user.is_active && (
        <Alert tone="warning" title="This account is inactive">
          The user can’t sign in until you reactivate them.
        </Alert>
      )}

      <div className="grid grid--2">
        <GlassCard title="Profile">
          <div className="profile-hero">
            <Avatar user={user} size={64} />
            <div>
              <p className="profile-hero__name">
                {displayName(user)} {isSelf && <Badge tone="accent">You</Badge>}
              </p>
              <p className="profile-hero__mail">{user.email}</p>
            </div>
          </div>
          <dl className="details">
            <div>
              <dt>Roles</dt>
              <dd>
                <RoleBadges roles={user.roles} />
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusBadges user={user} />
              </dd>
            </div>
            <div>
              <dt>Joined</dt>
              <dd>
                {formatDateTime(user.created_at)}{" "}
                <span className="muted">
                  ({formatRelative(user.created_at)})
                </span>
              </dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{formatDateTime(user.updated_at)}</dd>
            </div>
            <div>
              <dt>User ID</dt>
              <dd className="mono">{user.id}</dd>
            </div>
          </dl>
        </GlassCard>

        <GlassCard
          title="Danger zone"
          description="Deactivating is reversible. Deleting is not."
        >
          <p className="muted">
            Deactivate to block access while keeping the account and its
            history. Delete only when the data has to be erased.
          </p>
          <div className="form__actions">
            <Button
              variant="danger"
              icon={<Icon name="trash" size={17} />}
              disabled={isSelf}
              title={isSelf ? "You can’t delete your own account." : undefined}
              onClick={() => setPending({ type: "delete", user })}
            >
              Delete user…
            </Button>
          </div>
        </GlassCard>
      </div>

      <UserActionDialogs
        pending={pending}
        onClose={() => setPending(null)}
        onDone={(type) => {
          if (type === "delete") navigate("/admin/users", { replace: true });
        }}
      />
    </>
  );
}
