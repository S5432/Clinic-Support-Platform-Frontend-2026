import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  getAppointmentCatalog,
  getAvailability,
  createAppointmentHold,
  releaseAppointmentHold,
  confirmAppointmentBooking,
} from "../../../api/booking.js";
import { useToast } from "../../../context/ToastContext.jsx";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import Button from "../../../components/ui/Button.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import Skeleton from "../../../components/ui/Skeleton.jsx";
import { formatDateTime, formatDuration } from "../../../utils/format.js";
import { useCountdown } from "../../../hooks/useCountdown.js";

const STEPS = ["Service", "Clinic and doctor", "Time", "Confirm"];
const dateOnly = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const dateInTimezone = (timeZone) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return new Date(`${values.year}-${values.month}-${values.day}T12:00:00`);
};
const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};
const makeKey = () =>
  globalThis.crypto?.randomUUID?.() ||
  `booking-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const localTime = (value, timezone) => {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone,
    }).format(new Date(value));
  } catch {
    return new Date(value).toLocaleString();
  }
};

export default function BookingPage() {
  const { t, i18n } = useTranslation();
  useDocumentTitle(t("booking.title", "Book an appointment"));
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [slot, setSlot] = useState(null);
  const [hold, setHold] = useState(null);
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState(null);
  const { start: startHoldCountdown, remaining: holdRemaining } =
    useCountdown();
  const holdKey = useRef(null);
  const bookingKey = useRef(null);
  const holdRef = useRef(null);
  const catalogQuery = useQuery({
    queryKey: ["booking", "catalog", i18n.language],
    queryFn: ({ signal }) => getAppointmentCatalog(i18n.language, signal),
    staleTime: 60_000,
  });
  const entries = catalogQuery.data || [];
  const selectedEntry =
    entries.find((entry) => entry.service.id === serviceId) || null;
  const locations = selectedEntry?.locations || [];
  const doctors = (selectedEntry?.doctors || []).filter(
    (doctor) => !locationId || doctor.location_ids?.includes(locationId),
  );
  const availabilityQuery = useQuery({
    queryKey: [
      "booking",
      "availability",
      serviceId,
      locationId,
      doctorId,
      dateOnly(weekStart),
    ],
    queryFn: ({ signal }) =>
      getAvailability(
        {
          serviceId,
          locationId,
          doctorId,
          startDate: dateOnly(weekStart),
          endDate: dateOnly(addDays(weekStart, 6)),
        },
        signal,
      ),
    enabled: Boolean(serviceId && locationId && doctorId && step >= 2),
    staleTime: 15_000,
  });
  const slots = useMemo(
    () => availabilityQuery.data?.slots || [],
    [availabilityQuery.data?.slots],
  );
  const groupedSlots = useMemo(() => {
    const groups = { morning: [], afternoon: [], evening: [] };
    for (const item of slots) {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: availabilityQuery.data?.timezone || "UTC",
        hour: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date(item.starts_at));
      const hour = Number(
        parts.find((part) => part.type === "hour")?.value || 0,
      );
      groups[hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"].push(
        item,
      );
    }
    return groups;
  }, [slots, availabilityQuery.data?.timezone]);
  const holdMutation = useMutation({
    mutationFn: ({ payload, key }) => createAppointmentHold(payload, key),
  });
  const bookingMutation = useMutation({
    mutationFn: ({ payload, key }) => confirmAppointmentBooking(payload, key),
  });

  useEffect(() => {
    holdRef.current = hold;
    if (hold?.hold_expires_at) {
      const seconds = Math.max(
        0,
        Math.ceil(
          (new Date(hold.hold_expires_at).getTime() - Date.now()) / 1000,
        ),
      );
      startHoldCountdown(seconds);
    }
  }, [hold, startHoldCountdown]);
  useEffect(
    () => () => {
      const current = holdRef.current;
      if (current?.id && current.status === "held")
        releaseAppointmentHold(current.id).catch(() => {});
    },
    [],
  );

  function chooseService(id) {
    setServiceId(id);
    setLocationId("");
    setDoctorId("");
    setSlot(null);
    holdKey.current = null;
    bookingKey.current = null;
    setError(null);
  }
  function chooseLocation(id) {
    setLocationId(id);
    setDoctorId("");
    setSlot(null);
    holdKey.current = null;
    bookingKey.current = null;
    setError(null);
    const timezone = locations.find((item) => item.id === id)?.timezone;
    if (timezone) setWeekStart(dateInTimezone(timezone));
  }
  function goBack() {
    if (hold?.id && step >= 3) releaseAppointmentHold(hold.id).catch(() => {});
    if (hold) {
      setHold(null);
      holdRef.current = null;
      holdKey.current = null;
    }
    setStep((current) => Math.max(0, current - 1));
  }

  async function createHold() {
    if (!slot || holdMutation.isPending) return;
    setError(null);
    holdKey.current ||= makeKey();
    try {
      const result = await holdMutation.mutateAsync({
        payload: {
          service_id: serviceId,
          location_id: locationId,
          doctor_user_id: doctorId,
          starts_at: slot.starts_at,
        },
        key: holdKey.current,
      });
      setHold(result);
      holdRef.current = result;
      setStep(3);
    } catch (err) {
      setError(err);
      if (err?.status === 409 || err?.code === "CONFLICT") {
        holdKey.current = null;
        setSlot(null);
        await queryClient.invalidateQueries({
          queryKey: ["booking", "availability"],
        });
      }
    }
  }

  async function confirmBooking() {
    if (!hold?.id || bookingMutation.isPending) return;
    setError(null);
    bookingKey.current ||= makeKey();
    try {
      const result = await bookingMutation.mutateAsync({
        payload: {
          service_id: serviceId,
          location_id: locationId,
          doctor_user_id: doctorId,
          starts_at: slot.starts_at,
          hold_id: hold.id,
        },
        key: bookingKey.current,
      });
      setBooking(result);
      setHold(null);
      holdRef.current = null;
      await queryClient.invalidateQueries({ queryKey: ["patient-dashboard"] });
      await queryClient.invalidateQueries({
        queryKey: ["patient-appointments"],
      });
      toast.success(
        t("booking.success", "Your appointment request was received."),
      );
    } catch (err) {
      setError(err);
      if (err?.status === 409 || err?.code === "CONFLICT") {
        setHold(null);
        holdRef.current = null;
        holdKey.current = null;
        setSlot(null);
        setStep(2);
        await queryClient.invalidateQueries({
          queryKey: ["booking", "availability"],
        });
      }
      if (err?.status === 409 || err?.code === "CONFLICT")
        bookingKey.current = null;
    }
  }

  if (booking)
    return (
      <>
        <PageHeader
          title={t("booking.completeTitle", "Appointment submitted")}
          description={t(
            "booking.completeDescription",
            "The clinic has received your booking.",
          )}
        />
        <GlassCard>
          <div className="booking-success">
            <Badge tone="success">
              {booking.status === "confirmed"
                ? t("status.confirmed", "Confirmed")
                : t("status.pending_approval", "Pending approval")}
            </Badge>
            <h2>
              {booking.status === "confirmed"
                ? t("booking.confirmed", "Your appointment is confirmed")
                : t(
                    "booking.pending",
                    "Your appointment is awaiting clinic approval",
                  )}
            </h2>
            <p>
              {booking.service_name || selectedEntry?.translation?.name} ·{" "}
              {booking.location_name ||
                locations.find((item) => item.id === locationId)?.name}
            </p>
            <p>{formatDateTime(booking.starts_at)}</p>
            <Button onClick={() => navigate("/app/appointments")}>
              {t("booking.viewAppointments", "View appointments")}
            </Button>
          </div>
        </GlassCard>
      </>
    );

  return (
    <>
      <PageHeader
        title={t("booking.title", "Book an appointment")}
        description={t(
          "booking.subtitle",
          "Choose a service, clinic, available time and confirm your visit.",
        )}
      />
      <ol
        className="booking-steps"
        aria-label={t("booking.progress", "Booking progress")}
      >
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={
              index === step ? "is-current" : index < step ? "is-complete" : ""
            }
          >
            <span>{index + 1}</span>
            <span>{t(`booking.steps.${index}`, label)}</span>
          </li>
        ))}
      </ol>
      <ErrorAlert error={error} />
      {catalogQuery.isPending ? (
        <GlassCard>
          <Skeleton height={32} />
          <Skeleton height={72} />
          <Skeleton height={72} />
        </GlassCard>
      ) : catalogQuery.isError ? (
        <GlassCard>
          <ErrorAlert error={catalogQuery.error} />
          <Button variant="glass" onClick={() => catalogQuery.refetch()}>
            {t("common.retry", "Retry")}
          </Button>
        </GlassCard>
      ) : entries.length === 0 ? (
        <GlassCard>
          <EmptyState
            icon="search"
            title={t("booking.noServices", "No bookable services yet")}
          >
            {t(
              "booking.noServicesDescription",
              "The clinic has not published any services for online booking. Please contact the clinic.",
            )}
          </EmptyState>
        </GlassCard>
      ) : (
        <>
          {step === 0 && (
            <GlassCard
              title={t("booking.chooseService", "Choose a service")}
              description={t(
                "booking.chooseServiceDescription",
                "Select the type of care you need.",
              )}
            >
              <div className="booking-choice-grid">
                {entries.map((entry) => (
                  <button
                    type="button"
                    key={entry.service.id}
                    className={`booking-choice ${serviceId === entry.service.id ? "is-selected" : ""}`}
                    onClick={() => chooseService(entry.service.id)}
                  >
                    <strong>{entry.translation.name}</strong>
                    <span>
                      {entry.translation.description ||
                        entry.service.description ||
                        t(
                          "booking.serviceDescriptionFallback",
                          "Clinic appointment",
                        )}
                    </span>
                    {entry.service.duration_minutes && (
                      <small>
                        {entry.service.duration_minutes}{" "}
                        {t("booking.minutes", "minutes")}
                      </small>
                    )}
                  </button>
                ))}
              </div>
              <div className="form__actions">
                <Button disabled={!serviceId} onClick={() => setStep(1)}>
                  {t("common.continue", "Continue")}
                </Button>
              </div>
            </GlassCard>
          )}
          {step === 1 && (
            <GlassCard
              title={t(
                "booking.chooseClinicDoctor",
                "Choose clinic and doctor",
              )}
            >
              <div className="form">
                <label className="field">
                  <span className="field__label">
                    {t("booking.location", "Clinic location")}
                  </span>
                  <select
                    className="input"
                    value={locationId}
                    onChange={(event) => chooseLocation(event.target.value)}
                  >
                    <option value="">
                      {t("booking.selectLocation", "Select a location")}
                    </option>
                    {locations.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} — {item.city}, {item.country_code}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span className="field__label">
                    {t("booking.doctor", "Doctor")}
                  </span>
                  <select
                    className="input"
                    value={doctorId}
                    onChange={(event) => {
                      setDoctorId(event.target.value);
                      setSlot(null);
                    }}
                    disabled={!locationId}
                  >
                    <option value="">
                      {t("booking.selectDoctor", "Select a doctor")}
                    </option>
                    {doctors.map((item) => (
                      <option key={item.user_id} value={item.user_id}>
                        {item.full_name || t("booking.doctor", "Doctor")} ·{" "}
                        {item.specialty}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="field__hint">
                  {t("booking.locationTimezone", "Clinic time zone")}:{" "}
                  {locations.find((item) => item.id === locationId)?.timezone ||
                    "—"}
                </p>
                <div className="form__actions">
                  <Button variant="glass" onClick={goBack}>
                    {t("common.back", "Back")}
                  </Button>
                  <Button
                    disabled={!locationId || !doctorId}
                    onClick={() => setStep(2)}
                  >
                    {t("common.continue", "Continue")}
                  </Button>
                </div>
              </div>
            </GlassCard>
          )}
          {step === 2 && (
            <GlassCard
              title={t("booking.chooseTime", "Choose an available time")}
              description={`${t("booking.weekOf", "Week of")} ${weekStart.toLocaleDateString()}`}
            >
              <div className="booking-week">
                <Button
                  size="sm"
                  variant="glass"
                  onClick={() => {
                    setWeekStart(addDays(weekStart, -7));
                    setSlot(null);
                    holdKey.current = null;
                  }}
                  aria-label={t("booking.previousWeek", "Previous week")}
                >
                  ‹
                </Button>
                <span>
                  {dateOnly(weekStart)} – {dateOnly(addDays(weekStart, 6))}
                </span>
                <Button
                  size="sm"
                  variant="glass"
                  onClick={() => {
                    setWeekStart(addDays(weekStart, 7));
                    setSlot(null);
                    holdKey.current = null;
                  }}
                  aria-label={t("booking.nextWeek", "Next week")}
                >
                  ›
                </Button>
              </div>
              {availabilityQuery.isPending ? (
                <div className="booking-slot-grid">
                  <Skeleton height={40} />
                  <Skeleton height={40} />
                  <Skeleton height={40} />
                </div>
              ) : availabilityQuery.isError ? (
                <>
                  <ErrorAlert error={availabilityQuery.error} />
                  <Button
                    variant="glass"
                    onClick={() => availabilityQuery.refetch()}
                  >
                    {t("common.retry", "Retry")}
                  </Button>
                </>
              ) : slots.length === 0 ? (
                <EmptyState
                  icon="activity"
                  title={t("booking.noSlots", "No available times this week")}
                >
                  {t(
                    "booking.tryAnotherWeek",
                    "Choose another week to check availability.",
                  )}
                </EmptyState>
              ) : (
                <div className="booking-periods">
                  {Object.entries(groupedSlots)
                    .filter(([, items]) => items.length)
                    .map(([period, items]) => (
                      <section key={period}>
                        <h3>
                          {t(
                            `booking.${period}`,
                            period[0].toUpperCase() + period.slice(1),
                          )}
                        </h3>
                        <div className="booking-slot-grid">
                          {items.map((item) => (
                            <button
                              type="button"
                              key={`${item.starts_at}-${item.doctor_user_id}`}
                              className={`booking-slot ${slot?.starts_at === item.starts_at ? "is-selected" : ""}`}
                              onClick={() => {
                                setSlot(item);
                                holdKey.current = null;
                                bookingKey.current = null;
                              }}
                            >
                              {localTime(
                                item.local_starts_at || item.starts_at,
                                availabilityQuery.data?.timezone ||
                                  locations.find((x) => x.id === locationId)
                                    ?.timezone,
                              )}
                            </button>
                          ))}
                        </div>
                      </section>
                    ))}
                </div>
              )}
              <div className="form__actions">
                <Button variant="glass" onClick={goBack}>
                  {t("common.back", "Back")}
                </Button>
                <Button
                  disabled={!slot || availabilityQuery.isPending}
                  loading={holdMutation.isPending}
                  onClick={createHold}
                >
                  {t("booking.reserveTime", "Reserve this time")}
                </Button>
              </div>
              <p className="field__hint">
                {t(
                  "booking.holdNote",
                  "A selected time is not reserved until the clinic confirms a temporary hold.",
                )}
              </p>
            </GlassCard>
          )}
          {step === 3 && (
            <GlassCard
              title={t("booking.review", "Review your appointment")}
              description={t(
                "booking.reviewDescription",
                "Check the details before submitting your booking.",
              )}
            >
              <dl className="details">
                <div>
                  <dt>{t("booking.service", "Service")}</dt>
                  <dd>{selectedEntry?.translation?.name}</dd>
                </div>
                <div>
                  <dt>{t("booking.location", "Clinic")}</dt>
                  <dd>
                    {locations.find((item) => item.id === locationId)?.name}
                  </dd>
                </div>
                <div>
                  <dt>{t("booking.doctor", "Doctor")}</dt>
                  <dd>
                    {
                      doctors.find((item) => item.user_id === doctorId)
                        ?.full_name
                    }
                  </dd>
                </div>
                <div>
                  <dt>{t("booking.time", "Appointment time")}</dt>
                  <dd>
                    {slot &&
                      localTime(
                        slot.local_starts_at || slot.starts_at,
                        availabilityQuery.data?.timezone || "UTC",
                      )}
                  </dd>
                </div>
                <div>
                  <dt>{t("booking.holdExpires", "Hold expires")}</dt>
                  <dd>
                    {hold?.hold_expires_at
                      ? `${formatDateTime(hold.hold_expires_at)} (${formatDuration(holdRemaining)} ${t("booking.remaining", "remaining")})`
                      : "—"}
                  </dd>
                </div>
              </dl>
              {hold?.hold_expires_at && holdRemaining <= 0 && (
                <Alert tone="danger">
                  {t(
                    "booking.holdExpired",
                    "Your temporary hold may have expired. Go back and select another time.",
                  )}
                </Alert>
              )}
              <div className="form__actions">
                <Button variant="glass" onClick={goBack}>
                  {t("common.back", "Back")}
                </Button>
                <Button
                  loading={bookingMutation.isPending}
                  disabled={
                    !hold?.id || (hold.hold_expires_at && holdRemaining <= 0)
                  }
                  onClick={confirmBooking}
                >
                  {t("booking.confirmBooking", "Confirm booking")}
                </Button>
              </div>
            </GlassCard>
          )}
        </>
      )}
    </>
  );
}
