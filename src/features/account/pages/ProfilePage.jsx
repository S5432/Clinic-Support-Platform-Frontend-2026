import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../auth/AuthContext.jsx";
import { useToast } from "../../../context/ToastContext.jsx";
import { updateMe } from "../../../api/users.js";
import { fieldErrors } from "../../../api/errors.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { NAME_MAX, validateName } from "../../../utils/validators.js";
import {
  displayName,
  formatDate,
  formatDateTime,
} from "../../../utils/format.js";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import { TextField, SelectField } from "../../../components/ui/Field.jsx";
import Button from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import Avatar from "../../../components/ui/Avatar.jsx";
import Badge from "../../../components/ui/Badge.jsx";

const LANGUAGES = [
  ["en", "English"],
  ["pt-BR", "Português (Brasil)"],
  ["de", "Deutsch"],
  ["nl", "Nederlands"],
  ["es", "Español"],
];

function initialProfile(user) {
  return {
    full_name: user.full_name ?? "",
    phone: user.phone ?? "",
    preferred_language: user.preferred_language || "en",
    timezone:
      user.timezone ||
      Intl.DateTimeFormat().resolvedOptions().timeZone ||
      "UTC",
    marketing_opt_in: Boolean(user.marketing_opt_in),
  };
}

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  useDocumentTitle(t("account.profileTitle", "Profile"));
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState(() => initialProfile(user));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const original = useMemo(() => initialProfile(user), [user]);
  const dirty = JSON.stringify(values) !== JSON.stringify(original);

  useEffect(() => setValues(initialProfile(user)), [user]);

  function change(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (saving || !dirty) return;
    const nameError = validateName(values.full_name);
    setErrors(nameError ? { full_name: nameError } : {});
    setFormError(null);
    if (nameError) return;

    setSaving(true);
    try {
      const updated = await updateMe(values);
      setUser(updated);
      if (
        updated.preferred_language &&
        updated.preferred_language !== i18n.language
      ) {
        await i18n.changeLanguage(updated.preferred_language);
      }
      setValues(initialProfile(updated));
      toast.success(t("account.profileSaved", "Profile updated"));
    } catch (error) {
      const server = fieldErrors(error);
      setErrors({
        ...(server.full_name ? { full_name: server.full_name } : {}),
        ...(server.phone ? { phone: server.phone } : {}),
        ...(server.timezone ? { timezone: server.timezone } : {}),
        ...(server.preferred_language
          ? { preferred_language: server.preferred_language }
          : {}),
      });
      if (!Object.keys(server).length) setFormError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title={t("account.profileTitle", "Profile")}
        description={t(
          "account.profileDescription",
          "Manage your personal details, language and contact preferences.",
        )}
      />
      <div className="grid grid--2">
        <GlassCard
          title={t("account.personalDetails", "Personal details")}
          description={t(
            "account.emailCannotChange",
            "Your email address cannot be changed here.",
          )}
        >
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
              label={t("account.fullName", "Full name")}
              name="full_name"
              autoComplete="name"
              value={values.full_name}
              onChange={(event) => change("full_name", event.target.value)}
              error={errors.full_name}
              hint={`${values.full_name.trim().length}/${NAME_MAX} ${t("account.characters", "characters")}`}
            />
            <TextField
              label={t("account.phone", "Phone number")}
              name="phone"
              type="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(event) => change("phone", event.target.value)}
              error={errors.phone}
              hint={t(
                "account.phoneHint",
                "Include your country code, for example +1 555 010 1234.",
              )}
            />
            <SelectField
              label={t("account.preferredLanguage", "Preferred language")}
              value={values.preferred_language}
              onChange={(event) =>
                change("preferred_language", event.target.value)
              }
            >
              {LANGUAGES.map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </SelectField>
            {errors.preferred_language && (
              <p className="field__error">{errors.preferred_language}</p>
            )}
            <TextField
              label={t("account.timezone", "Time zone")}
              name="timezone"
              value={values.timezone}
              onChange={(event) => change("timezone", event.target.value)}
              error={errors.timezone}
              hint={t(
                "account.timezoneHint",
                "Use an IANA time zone such as Asia/Kolkata.",
              )}
            />
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={values.marketing_opt_in}
                onChange={(event) =>
                  change("marketing_opt_in", event.target.checked)
                }
              />
              <span>
                {t(
                  "account.marketingOptIn",
                  "I agree to receive occasional product and clinic updates.",
                )}
              </span>
            </label>
            <div className="form__actions">
              <Button type="submit" loading={saving} disabled={!dirty}>
                {t("common.saveChanges", "Save changes")}
              </Button>
              {dirty && !saving && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setValues(original);
                    setErrors({});
                  }}
                >
                  {t("common.discard", "Discard")}
                </Button>
              )}
            </div>
          </form>
        </GlassCard>
        <GlassCard title={t("account.accountDetails", "Account details")}>
          <dl className="details">
            <div>
              <dt>{t("account.email", "Email")}</dt>
              <dd>
                {user.email}{" "}
                <Badge tone={user.is_verified ? "success" : "warning"} dot>
                  {user.is_verified
                    ? t("account.verified", "Verified")
                    : t("account.unverified", "Unverified")}
                </Badge>
              </dd>
            </div>
            <div>
              <dt>{t("account.roles", "Roles")}</dt>
              <dd className="chips">
                {(user.roles || []).map((role) => (
                  <Badge
                    key={role}
                    tone={role === "admin" ? "accent" : "neutral"}
                  >
                    {role}
                  </Badge>
                ))}
              </dd>
            </div>
            <div>
              <dt>{t("account.status", "Status")}</dt>
              <dd>
                <Badge tone={user.is_active ? "success" : "danger"} dot>
                  {user.is_active
                    ? t("account.active", "Active")
                    : t("account.inactive", "Inactive")}
                </Badge>
              </dd>
            </div>
            <div>
              <dt>{t("account.mfa", "Multi-factor authentication")}</dt>
              <dd>
                <Badge tone={user.mfa_enabled ? "success" : "neutral"}>
                  {user.mfa_enabled
                    ? t("account.enabled", "Enabled")
                    : t("account.disabled", "Disabled")}
                </Badge>
              </dd>
            </div>
            <div>
              <dt>{t("account.memberSince", "Member since")}</dt>
              <dd>{formatDate(user.created_at)}</dd>
            </div>
            <div>
              <dt>{t("account.lastUpdated", "Last updated")}</dt>
              <dd>{formatDateTime(user.updated_at)}</dd>
            </div>
          </dl>
        </GlassCard>
      </div>
    </>
  );
}
