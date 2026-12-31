import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  cancelAppointment,
  getAppointment,
  getAppointmentHistory,
  getAppointmentRescheduleHistory,
  getCancellationEligibility,
  getRescheduleEligibility,
  requestLateCancellation,
  requestLateReschedule,
  rescheduleAppointment,
} from "../../../api/appointments.js";
import { getAvailability } from "../../../api/booking.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import Button from "../../../components/ui/Button.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import Skeleton from "../../../components/ui/Skeleton.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import { AppointmentStatus } from "./AppointmentsPage.jsx";
import { formatDateTime } from "../../../utils/format.js";

const dateOnly = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};
const localTime = (value, zone) => {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: zone || "UTC",
    }).format(new Date(value));
  } catch {
    return new Date(value).toLocaleString();
  }
};

export default function AppointmentDetailPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState(null);
  const [reason, setReason] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState(() =>
    dateOnly(addDays(new Date(), 1)),
  );
  const [actionError, setActionError] = useState(null);
  const [notice, setNotice] = useState("");
  useDocumentTitle(t("appointments.detailTitle", "Appointment details"));
  const appointmentQuery = useQuery({
    queryKey: ["appointment", id],
    queryFn: ({ signal }) => getAppointment(id, signal),
  });
  const appointment = appointmentQuery.data;
  const historyQuery = useQuery({
    queryKey: ["appointment", id, "history"],
    queryFn: ({ signal }) => getAppointmentHistory(id, signal),
    enabled: Boolean(appointment),
  });
  const rescheduleHistoryQuery = useQuery({
    queryKey: ["appointment", id, "reschedule-history"],
    queryFn: ({ signal }) => getAppointmentRescheduleHistory(id, signal),
    enabled: Boolean(appointment),
  });
  const cancelEligibilityQuery = useQuery({
    queryKey: ["appointment", id, "cancel-eligibility"],
    queryFn: ({ signal }) => getCancellationEligibility(id, signal),
    enabled: Boolean(appointment),
  });
  const rescheduleEligibilityQuery = useQuery({
    queryKey: ["appointment", id, "reschedule-eligibility"],
    queryFn: ({ signal }) => getRescheduleEligibility(id, signal),
    enabled: Boolean(appointment),
  });
  const availabilityQuery = useQuery({
    queryKey: ["appointment", id, "replacement-slots", rescheduleDate],
    queryFn: ({ signal }) =>
      getAvailability(
        {
          serviceId: appointment.service_id,
          locationId: appointment.location_id,
          doctorId: appointment.doctor_user_id,
          startDate: rescheduleDate,
          endDate: rescheduleDate,
        },
        signal,
      ),
    enabled: Boolean(appointment && dialog === "reschedule"),
    staleTime: 10_000,
  });
  const slots = useMemo(
    () =>
      (availabilityQuery.data?.slots || []).filter(
        (slot) => slot.starts_at !== appointment?.starts_at,
      ),
    [availabilityQuery.data, appointment?.starts_at],
  );
  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["appointment", id] }),
      queryClient.invalidateQueries({ queryKey: ["appointments"] }),
      queryClient.invalidateQueries({ queryKey: ["patient-dashboard"] }),
      queryClient.invalidateQueries({
        queryKey: ["appointment", id, "history"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["appointment", id, "reschedule-history"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["appointment", id, "cancel-eligibility"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["appointment", id, "reschedule-eligibility"],
      }),
    ]);
  };
  const mutation = useMutation({
    mutationFn: async () => {
      if (dialog === "cancel") return cancelAppointment(id, reason.trim());
      if (dialog === "late-cancel")
        return requestLateCancellation(id, reason.trim());
      const slot = slots.find((item) => item.starts_at === selectedSlot);
      if (!slot)
        throw new Error(
          t("appointments.chooseSlot", "Choose an available replacement time."),
        );
      const payload = {
        starts_at: slot.starts_at,
        location_id: appointment.location_id,
        doctor_user_id: appointment.doctor_user_id,
        reason: reason.trim() || null,
      };
      return dialog === "late-reschedule"
        ? requestLateReschedule(id, { ...payload, reason: reason.trim() })
        : rescheduleAppointment(id, payload);
    },
    onSuccess: async () => {
      setNotice(
        dialog === "late-cancel" || dialog === "late-reschedule"
          ? t(
              "appointments.pendingReview",
              "Your request was sent. Your current appointment has not changed and is waiting for staff review.",
            )
          : dialog === "cancel"
            ? t(
                "appointments.cancelledSuccess",
                "Your appointment was cancelled.",
              )
            : t(
                "appointments.rescheduledSuccess",
                "Your appointment was rescheduled.",
              ),
      );
      setDialog(null);
      setReason("");
      setSelectedSlot("");
      await refresh();
    },
    onError: setActionError,
  });

  if (appointmentQuery.isPending)
    return (
      <>
        <PageHeader
          title={t("appointments.detailTitle", "Appointment details")}
          back={{
            to: "/app/appointments",
            label: t("appointments.back", "All appointments"),
          }}
        />
        <GlassCard>
          <Skeleton height={34} />
          <Skeleton height={120} />
        </GlassCard>
      </>
    );
  if (appointmentQuery.isError)
    return (
      <>
        <PageHeader
          title={t("appointments.detailTitle", "Appointment details")}
          back={{
            to: "/app/appointments",
            label: t("appointments.back", "All appointments"),
          }}
        />
        <GlassCard>
          <ErrorAlert error={appointmentQuery.error} />
          <Button variant="glass" onClick={() => appointmentQuery.refetch()}>
            {t("common.retry", "Retry")}
          </Button>
        </GlassCard>
      </>
    );

  const cancelEligibility = cancelEligibilityQuery.data;
  const rescheduleEligibility = rescheduleEligibilityQuery.data;
  const canCancel = cancelEligibility?.can_cancel_now;
  const canLateCancel = cancelEligibility?.can_request_late_cancellation;
  const canReschedule = rescheduleEligibility?.can_reschedule_now;
  const canLateReschedule = rescheduleEligibility?.can_request_late_reschedule;
  const closeDialog = () => {
    setDialog(null);
    setReason("");
    setActionError(null);
    setSelectedSlot("");
  };
  const submitLabel =
    dialog === "cancel"
      ? t("appointments.confirmCancel", "Confirm cancellation")
      : dialog === "late-cancel"
        ? t("appointments.sendRequest", "Send request")
        : dialog === "late-reschedule"
          ? t("appointments.sendRequest", "Send request")
          : t("appointments.confirmReschedule", "Confirm new time");

  return (
    <>
      <PageHeader
        title={t("appointments.detailTitle", "Appointment details")}
        description={t(
          "appointments.detailSubtitle",
          "Appointment information, changes and available actions.",
        )}
        back={{
          to: "/app/appointments",
          label: t("appointments.back", "All appointments"),
        }}
      />
      <GlassCard className="appointment-detail-card">
        {notice && <Alert tone="success">{notice}</Alert>}
        <div className="appointment-card__top">
          <div>
            <p className="eyebrow">
              {t("appointments.reference", "Appointment reference")}
            </p>
            <h2>
              {appointment.service_name ||
                t("appointments.clinicVisit", "Clinic visit")}
            </h2>
          </div>
          <div>
            <AppointmentStatus status={appointment.status} />
            <p className="field__hint">
              {t(
                `appointments.status.${appointment.status}`,
                {
                  held: "A temporary slot hold is active.",
                  pending_approval: "The clinic needs to approve this booking.",
                  confirmed: "Your visit is scheduled.",
                  checked_in: "You have checked in for this visit.",
                  completed: "This visit is complete.",
                  rejected: "The clinic did not approve this booking.",
                  cancelled: "This appointment has been cancelled.",
                  no_show: "The appointment was recorded as a no-show.",
                  expired: "The temporary hold expired.",
                }[appointment.status] || "Current appointment status.",
              )}
            </p>
          </div>
        </div>
        <dl className="details">
          <div>
            <dt>{t("appointments.dateTime", "Date and time")}</dt>
            <dd>{localTime(appointment.starts_at, appointment.timezone)}</dd>
          </div>
          <div>
            <dt>{t("appointments.doctor", "Doctor")}</dt>
            <dd>{appointment.doctor_name || "—"}</dd>
          </div>
          <div>
            <dt>{t("appointments.location", "Location")}</dt>
            <dd>{appointment.location_name || "—"}</dd>
          </div>
          <div>
            <dt>{t("appointments.timezone", "Clinic time zone")}</dt>
            <dd>{appointment.timezone}</dd>
          </div>
          <div>
            <dt>{t("appointments.endsAt", "Ends")}</dt>
            <dd>{localTime(appointment.ends_at, appointment.timezone)}</dd>
          </div>
          <div>
            <dt>{t("appointments.createdAt", "Booked")}</dt>
            <dd>{formatDateTime(appointment.created_at)}</dd>
          </div>
        </dl>
        {(cancelEligibilityQuery.isError ||
          rescheduleEligibilityQuery.isError) && (
          <Alert tone="warning">
            {t(
              "appointments.eligibilityError",
              "We could not verify appointment policy right now. Cancellation and rescheduling actions are unavailable until the clinic policy can be checked.",
            )}
          </Alert>
        )}
        {cancelEligibilityQuery.isPending ||
        rescheduleEligibilityQuery.isPending ? (
          <Skeleton height={42} />
        ) : (
          <div className="appointment-actions">
            {canCancel && (
              <Button
                variant="danger"
                onClick={() => {
                  setDialog("cancel");
                  setActionError(null);
                }}
              >
                {t("appointments.cancel", "Cancel appointment")}
              </Button>
            )}
            {canLateCancel && (
              <Button
                variant="glass"
                onClick={() => {
                  setDialog("late-cancel");
                  setActionError(null);
                }}
              >
                {t(
                  "appointments.requestCancellation",
                  "Request late cancellation",
                )}
              </Button>
            )}
            {canReschedule && (
              <Button
                variant="primary"
                onClick={() => {
                  setDialog("reschedule");
                  setActionError(null);
                }}
              >
                {t("appointments.reschedule", "Reschedule")}
              </Button>
            )}
            {canLateReschedule && (
              <Button
                variant="glass"
                onClick={() => {
                  setDialog("late-reschedule");
                  setActionError(null);
                }}
              >
                {t("appointments.requestReschedule", "Request late reschedule")}
              </Button>
            )}
            {!canCancel &&
              !canLateCancel &&
              !canReschedule &&
              !canLateReschedule && (
                <Alert tone="info">
                  {cancelEligibility?.reason ||
                    rescheduleEligibility?.reason ||
                    t(
                      "appointments.noActions",
                      "No self-service changes are available for this appointment. Contact the clinic if you need help.",
                    )}
                </Alert>
              )}
          </div>
        )}
      </GlassCard>

      <div className="grid grid--2 appointment-history-grid">
        <GlassCard
          title={t("appointments.statusHistory", "Appointment history")}
          description={t(
            "appointments.statusHistoryDescription",
            "Recorded status and staff updates.",
          )}
        >
          {historyQuery.isPending ? (
            <Skeleton height={80} />
          ) : historyQuery.isError ? (
            <ErrorAlert error={historyQuery.error} />
          ) : !historyQuery.data?.length ? (
            <p className="muted">
              {t("appointments.noHistory", "No history entries yet.")}
            </p>
          ) : (
            <ol className="appointment-timeline">
              {historyQuery.data.map((event) => (
                <li key={event.id}>
                  <strong>{event.to_status?.replaceAll("_", " ")}</strong>
                  <time>{formatDateTime(event.created_at)}</time>
                  {event.from_status && (
                    <span>
                      {event.from_status.replaceAll("_", " ")} →{" "}
                      {event.to_status.replaceAll("_", " ")}
                    </span>
                  )}
                  {event.note && <p>{event.note}</p>}
                </li>
              ))}
            </ol>
          )}
        </GlassCard>
        <GlassCard
          title={t("appointments.rescheduleHistory", "Rescheduling history")}
          description={t(
            "appointments.rescheduleHistoryDescription",
            "Previous and requested appointment times.",
          )}
        >
          {rescheduleHistoryQuery.isPending ? (
            <Skeleton height={80} />
          ) : rescheduleHistoryQuery.isError ? (
            <ErrorAlert error={rescheduleHistoryQuery.error} />
          ) : !rescheduleHistoryQuery.data?.length ? (
            <p className="muted">
              {t(
                "appointments.noRescheduleHistory",
                "No rescheduling changes recorded.",
              )}
            </p>
          ) : (
            <ol className="appointment-timeline">
              {rescheduleHistoryQuery.data.map((event) => (
                <li key={event.id}>
                  <strong>{event.change_type?.replaceAll("_", " ")}</strong>
                  <time>{formatDateTime(event.created_at)}</time>
                  <span>
                    {localTime(event.old_starts_at, appointment.timezone)} →{" "}
                    {localTime(event.new_starts_at, appointment.timezone)}
                  </span>
                  {event.reason && <p>{event.reason}</p>}
                </li>
              ))}
            </ol>
          )}
        </GlassCard>
      </div>

      <Modal
        open={Boolean(dialog)}
        onClose={closeDialog}
        title={
          dialog === "cancel"
            ? t("appointments.cancelTitle", "Cancel appointment?")
            : dialog === "late-cancel"
              ? t("appointments.lateCancelTitle", "Request a late cancellation")
              : t(
                  "appointments.rescheduleTitle",
                  "Choose a new appointment time",
                )
        }
        description={
          dialog === "late-cancel" || dialog === "late-reschedule"
            ? t(
                "appointments.staffReviewNote",
                "This request will be sent to clinic staff. Your current appointment remains unchanged until it is reviewed.",
              )
            : undefined
        }
        footer={
          <>
            <Button variant="glass" onClick={closeDialog}>
              {t("common.close", "Close")}
            </Button>
            <Button
              variant={dialog === "cancel" ? "danger" : "primary"}
              loading={mutation.isPending}
              disabled={
                ((dialog === "reschedule" || dialog === "late-reschedule") &&
                  (!selectedSlot ||
                    (dialog === "late-reschedule" &&
                      reason.trim().length < 3))) ||
                (dialog === "late-cancel" && reason.trim().length < 3)
              }
              onClick={() => {
                setActionError(null);
                mutation.mutate();
              }}
            >
              {submitLabel}
            </Button>
          </>
        }
      >
        <ErrorAlert error={actionError} />
        {/* {(dialog === "cancel" || dialog === "late-cancel") && (
          <label className="field">
            <span className="field__label">
              {t(
                "appointments.reason",
                "Reason (optional for direct cancellation)",
              )}
            </span>
            <textarea
              className="input"
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={t(
                "appointments.reasonPlaceholder",
                "Tell the clinic why you need to cancel",
              )}
            />
          </label>
        )} */}
        {(dialog === "cancel" || dialog === "late-cancel") && (
          <div className="field">
            <label
              className="field__label"
              htmlFor="appointment-cancellation-reason"
            >
              {t(
                "appointments.reason",
                "Reason (optional for direct cancellation)",
              )}
            </label>

            <textarea
              id="appointment-cancellation-reason"
              className="input"
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={t(
                "appointments.reasonPlaceholder",
                "Tell the clinic why you need to cancel",
              )}
            />
          </div>
        )}

        {(dialog === "reschedule" || dialog === "late-reschedule") && (
          <div className="form">
            <label className="field">
              <span className="field__label">
                {t("appointments.newDate", "New date")}
              </span>
              <input
                className="input"
                type="date"
                min={dateOnly(new Date())}
                value={rescheduleDate}
                onChange={(event) => {
                  setRescheduleDate(event.target.value);
                  setSelectedSlot("");
                }}
              />
            </label>
            <label className="field">
              <span className="field__label">
                {t("appointments.availableTimes", "Available times")}
              </span>
              <select
                className="input"
                value={selectedSlot}
                onChange={(event) => setSelectedSlot(event.target.value)}
                disabled={
                  availabilityQuery.isPending || availabilityQuery.isError
                }
              >
                <option value="">
                  {availabilityQuery.isPending
                    ? t("common.loading", "Loading…")
                    : t("appointments.selectTime", "Select a time")}
                </option>
                {slots.map((slot) => (
                  <option key={slot.starts_at} value={slot.starts_at}>
                    {localTime(
                      slot.local_starts_at || slot.starts_at,
                      availabilityQuery.data?.timezone || appointment.timezone,
                    )}
                  </option>
                ))}
              </select>
            </label>
            {availabilityQuery.isError && (
              <ErrorAlert error={availabilityQuery.error} />
            )}
            {!availabilityQuery.isPending &&
              !availabilityQuery.isError &&
              slots.length === 0 && (
                <Alert tone="info">
                  {t(
                    "appointments.noReplacementSlots",
                    "No replacement times are available on this date. Choose another date.",
                  )}
                </Alert>
              )}
            <label className="field">
              <span className="field__label">
                {t("appointments.reason", "Reason")}
                {dialog === "late-reschedule" ? " *" : ""}
              </span>
              <textarea
                className="input"
                rows={3}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder={t(
                  "appointments.rescheduleReasonPlaceholder",
                  "Add a note for the clinic",
                )}
              />
            </label>
          </div>
        )}
      </Modal>
    </>
  );
}
