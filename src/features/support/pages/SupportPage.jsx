import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { LifeBuoy, Send } from "lucide-react";
import { createSupportCase, listMySupportCases } from "../../../api/support.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import { useToast } from "../../../context/ToastContext.jsx";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import Button from "../../../components/ui/Button.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import Skeleton from "../../../components/ui/Skeleton.jsx";
import { TextField, SelectField } from "../../../components/ui/Field.jsx";
import { formatDateTime } from "../../../utils/format.js";
import { validateSupportForm } from "../supportValidation.js";

const INITIAL = {
  category: "appointment",
  subject: "",
  message: "",
  priority: "normal",
  appointment_id: "",
};
const STATUS_TONES = {
  open: "info",
  assigned: "warning",
  in_progress: "warning",
  resolved: "success",
  closed: "neutral",
};
const categories = [
  "appointment",
  "billing",
  "technical",
  "records",
  "access",
  "other",
];

export default function SupportPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  useDocumentTitle(t("support.title", "Clinic support"));
  const query = useQuery({
    queryKey: ["support-cases"],
    queryFn: ({ signal }) => listMySupportCases(signal),
    staleTime: 15_000,
  });
  const cases = useMemo(
    () => (Array.isArray(query.data?.items) ? query.data.items : []),
    [query.data],
  );
  const mutation = useMutation({
    mutationFn: createSupportCase,
    onSuccess: () => {
      setForm(INITIAL);
      setErrors({});
      queryClient.invalidateQueries({ queryKey: ["support-cases"] });
      toast.success(
        t("support.sentTitle", "Request sent"),
        t(
          "support.sentDescription",
          "Your support request was submitted to the clinic.",
        ),
      );
    },
    onError: (error) =>
      toast.error(
        t("support.sendError", "Could not send request"),
        error.message,
      ),
  });
  function validate() {
    const validation = validateSupportForm(form);
    const next = Object.fromEntries(
      Object.entries(validation).map(([key, value]) => [
        key,
        t(
          `support.${value === "required" ? "required" : value === "subject" ? "subjectError" : value === "message" ? "messageError" : "appointmentIdError"}`,
          value,
        ),
      ]),
    );
    setErrors(next);
    return Object.keys(next).length === 0;
  }
  function submit(event) {
    event.preventDefault();
    if (!validate()) return;
    mutation.mutate({
      ...form,
      appointmentId: form.appointment_id || undefined,
    });
  }
  return (
    <>
      <PageHeader
        title={t("support.title", "Clinic support")}
        description={t(
          "support.description",
          "Contact the clinic team and follow the progress of your requests.",
        )}
      />
      <Alert
        tone="warning"
        title={t("support.emergencyTitle", "Not for emergencies")}
      >
        {t(
          "support.emergencyDescription",
          "This form is not monitored for emergencies. If you need urgent medical help, call your local emergency services.",
        )}
      </Alert>
      <div className="phase4-support-grid">
        <GlassCard>
          <h2 className="phase4-section-title">
            <LifeBuoy size={19} />{" "}
            {t("support.contactTitle", "Contact the clinic")}
          </h2>
          <form className="form" onSubmit={submit} noValidate>
            <SelectField
              label={t("support.category", "Category")}
              value={form.category}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  category: event.target.value,
                }))
              }
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {t(`support.categories.${category}`, category)}
                </option>
              ))}
            </SelectField>
            <TextField
              label={t("support.subject", "Subject")}
              value={form.subject}
              maxLength={160}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  subject: event.target.value,
                }))
              }
              error={errors.subject}
            />
            <label className={`field ${errors.message ? "has-error" : ""}`}>
              <span className="field__label">
                {t("support.message", "How can we help?")}
              </span>
              <textarea
                className="input phase4-textarea"
                rows={5}
                maxLength={2000}
                value={form.message}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    message: event.target.value,
                  }))
                }
                aria-invalid={Boolean(errors.message)}
              />
              <span className="field__hint">{form.message.length}/2000</span>
              {errors.message && (
                <span className="field__error">{errors.message}</span>
              )}
            </label>
            <SelectField
              label={t("support.priority", "Priority")}
              value={form.priority}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  priority: event.target.value,
                }))
              }
            >
              <option value="normal">
                {t("support.priorityNormal", "Normal")}
              </option>
              <option value="high">{t("support.priorityHigh", "High")}</option>
              <option value="urgent">
                {t("support.priorityUrgent", "Urgent")}
              </option>
            </SelectField>
            <TextField
              label={t("support.appointmentId", "Appointment ID")}
              optional
              value={form.appointment_id}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  appointment_id: event.target.value,
                }))
              }
              error={errors.appointment_id}
              hint={t(
                "support.appointmentIdHint",
                "Add an appointment ID if this request relates to a specific visit.",
              )}
            />
            <div className="form__actions">
              <Button
                type="submit"
                loading={mutation.isPending}
                icon={<Send size={16} />}
              >
                {t("support.send", "Send request")}
              </Button>
            </div>
          </form>
        </GlassCard>
        <section
          className="phase4-support-cases"
          aria-labelledby="support-cases-heading"
        >
          <h2 id="support-cases-heading">
            {t("support.yourCases", "Your support requests")}
          </h2>
          {query.isPending ? (
            <GlassCard>
              <Skeleton height={74} />
              <Skeleton height={74} />
            </GlassCard>
          ) : query.isError ? (
            <GlassCard>
              <ErrorAlert error={query.error} />
              <Button variant="glass" onClick={() => query.refetch()}>
                {t("common.retry", "Try again")}
              </Button>
            </GlassCard>
          ) : cases.length === 0 ? (
            <GlassCard>
              <EmptyState
                icon="mail"
                title={t("support.noCases", "No support requests yet")}
              >
                {t(
                  "support.noCasesDescription",
                  "Requests you send to the clinic will appear here.",
                )}
              </EmptyState>
            </GlassCard>
          ) : (
            <div className="phase4-list">
              {cases.map((item) => (
                <GlassCard key={item.id} className="phase4-case">
                  <div className="phase4-case__top">
                    <strong>{item.subject}</strong>
                    <Badge tone={STATUS_TONES[item.status] || "neutral"}>
                      {t(
                        `support.status.${item.status}`,
                        item.status?.replaceAll("_", " ") || "Unknown",
                      )}
                    </Badge>
                  </div>
                  <p>{item.message}</p>
                  <div className="phase4-case__meta">
                    <span>
                      {t("support.caseId", "Case")} ·{" "}
                      {String(item.id).slice(0, 8)}
                    </span>
                    <span>
                      {item.created_at ? formatDateTime(item.created_at) : ""}
                    </span>
                  </div>
                  {item.resolution_note && (
                    <Alert
                      tone="success"
                      title={t("support.resolution", "Clinic update")}
                    >
                      {item.resolution_note}
                    </Alert>
                  )}
                </GlassCard>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
