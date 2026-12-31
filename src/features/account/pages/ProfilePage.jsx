import { useState } from "react";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { useToast } from "../../../context/ToastContext.jsx";
import { updateMe } from "../../../api/users.js";
import { fieldErrors } from "../../../api/errors.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { NAME_MAX, validateName } from "../../../utils/validators.js";
import { displayName, formatDate, formatDateTime } from "../../../utils/format.js";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import { TextField } from "../../../components/ui/Field.jsx";
import Button from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import Avatar from "../../../components/ui/Avatar.jsx";
import Badge from "../../../components/ui/Badge.jsx";

export default function ProfilePage() {
  useDocumentTitle("Account");
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user.full_name ?? "");
  const [fieldError, setFieldError] = useState("");
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const dirty = name.trim() !== (user.full_name ?? "");

  async function onSubmit(e) {
    e.preventDefault();
    if (saving || !dirty) return;
    const problem = validateName(name);
    setFieldError(problem);
    setFormError(null);
    if (problem) return;

    setSaving(true);
    try {
      const updated = await updateMe(name);
      setUser(updated);
      setName(updated.full_name ?? "");
      toast.success("Profile updated");
    } catch (err) {
      const server = fieldErrors(err);
      if (server.full_name) setFieldError(server.full_name);
      else setFormError(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Account" description="Your personal details and how you appear to other people." />

      <div className="grid grid--2">
        <GlassCard title="Profile" description="Your email address can’t be changed here.">
          <div className="profile-hero">
            <Avatar user={user} size={64} />
            <div>
              <p className="profile-hero__name">{displayName(user)}</p>
              <p className="profile-hero__mail">{user.email}</p>
            </div>
          </div>
          <ErrorAlert error={formError} />
          <form className="form" onSubmit={onSubmit} noValidate>
            <TextField
              label="Full name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fieldError}
              hint={`${name.trim().length}/${NAME_MAX} characters. Leave empty to remove your name.`}
            />
            <div className="form__actions">
              <Button type="submit" loading={saving} disabled={!dirty}>
                Save changes
              </Button>
              {dirty && !saving && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setName(user.full_name ?? "");
                    setFieldError("");
                  }}
                >
                  Discard
                </Button>
              )}
            </div>
          </form>
        </GlassCard>

        <GlassCard title="Account details">
          <dl className="details">
            <div>
              <dt>Email</dt>
              <dd>
                {user.email}{" "}
                <Badge tone={user.is_verified ? "success" : "warning"} dot>
                  {user.is_verified ? "Verified" : "Unverified"}
                </Badge>
              </dd>
            </div>
            <div>
              <dt>Roles</dt>
              <dd className="chips">
                {user.roles.map((r) => (
                  <Badge key={r} tone={r === "admin" ? "accent" : "neutral"}>
                    {r}
                  </Badge>
                ))}
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <Badge tone={user.is_active ? "success" : "danger"} dot>
                  {user.is_active ? "Active" : "Inactive"}
                </Badge>
              </dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>{formatDate(user.created_at)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{formatDateTime(user.updated_at)}</dd>
            </div>
          </dl>
        </GlassCard>
      </div>
    </>
  );
}
