import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "../../../api/notifications.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { useToast } from "../../../context/ToastContext.jsx";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import Button from "../../../components/ui/Button.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import Skeleton from "../../../components/ui/Skeleton.jsx";

const DEFAULTS = {
  email_enabled: true,
  in_app_enabled: true,
  appointment_updates: true,
  reminders_enabled: true,
  locale: "en",
};
const OPTIONS = [
  "email_enabled",
  "in_app_enabled",
  "appointment_updates",
  "reminders_enabled",
];
const pickPreferences = (value) => ({
  email_enabled: Boolean(value.email_enabled),
  in_app_enabled: Boolean(value.in_app_enabled),
  appointment_updates: Boolean(value.appointment_updates),
  reminders_enabled: Boolean(value.reminders_enabled),
  locale: value.locale || "en",
});

export default function NotificationPreferencesPage() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const toast = useToast();
  const query = useQuery({
    queryKey: ["notification-preferences"],
    queryFn: ({ signal }) => getNotificationPreferences(signal),
  });
  const [values, setValues] = useState(DEFAULTS);
  useDocumentTitle(
    t("notificationPreferences.title", "Notification preferences"),
  );
  useEffect(() => {
    if (query.data) setValues(pickPreferences({ ...DEFAULTS, ...query.data }));
  }, [query.data]);
  const mutation = useMutation({
    mutationFn: updateNotificationPreferences,
    onSuccess: (data) => {
      queryClient.setQueryData(["notification-preferences"], data);
      setValues(pickPreferences({ ...DEFAULTS, ...data }));
      if (data?.locale && data.locale !== i18n.language)
        i18n.changeLanguage(data.locale);
      toast.success(
        t("common.saved", "Saved"),
        t(
          "notificationPreferences.saved",
          "Your notification preferences have been updated.",
        ),
      );
    },
    onError: (error) =>
      toast.error(t("common.error", "Something went wrong"), error.message),
  });
  const toggle = (key) =>
    setValues((current) => ({ ...current, [key]: !current[key] }));
  return (
    <>
      <PageHeader
        title={t("notificationPreferences.title", "Notification preferences")}
        description={t(
          "notificationPreferences.description",
          "Choose which clinic updates you receive and your preferred language.",
        )}
      />
      {query.isPending ? (
        <GlassCard>
          <Skeleton height={55} />
          <Skeleton height={55} />
          <Skeleton height={55} />
        </GlassCard>
      ) : query.isError ? (
        <GlassCard>
          <ErrorAlert error={query.error} />
          <Button variant="glass" onClick={() => query.refetch()}>
            {t("common.retry", "Try again")}
          </Button>
        </GlassCard>
      ) : (
        <GlassCard className="phase4-preferences">
          <div className="phase4-preferences__options">
            {OPTIONS.map((key) => (
              <label className="phase4-preference" key={key}>
                <span>
                  <strong>
                    {t(
                      `notificationPreferences.${key}`,
                      key.replaceAll("_", " "),
                    )}
                  </strong>
                  <small>
                    {t(
                      `notificationPreferences.${key}Hint`,
                      "Manage this type of notification.",
                    )}
                  </small>
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(values[key])}
                  onChange={() => toggle(key)}
                />
              </label>
            ))}
          </div>
          <label className="field">
            <span className="field__label">
              {t("notificationPreferences.language", "Notification language")}
            </span>
            <select
              className="input input--select"
              value={values.locale || "en"}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  locale: event.target.value,
                }))
              }
            >
              {[
                ["en", "English"],
                ["pt-BR", "Português (Brasil)"],
                ["de", "Deutsch"],
                ["nl", "Nederlands"],
                ["es", "Español"],
              ].map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <div className="form__actions">
            <Button
              loading={mutation.isPending}
              onClick={() => mutation.mutate(pickPreferences(values))}
            >
              {t("common.saveChanges", "Save changes")}
            </Button>
          </div>
        </GlassCard>
      )}
    </>
  );
}
