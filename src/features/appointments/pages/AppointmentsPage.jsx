import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { listAppointments } from "../../../api/appointments.js";
import { useDocumentTitle } from "../../../hooks/useDocumentTitle.js";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import GlassCard from "../../../components/ui/GlassCard.jsx";
import Badge from "../../../components/ui/Badge.jsx";
import Button from "../../../components/ui/Button.jsx";
import Alert from "../../../components/ui/Alert.jsx";
import ErrorAlert from "../../../components/ui/ErrorAlert.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import Skeleton from "../../../components/ui/Skeleton.jsx";
import { formatDateTime } from "../../../utils/format.js";

const STATUS = {
  held: ["warning", "Temporary hold"],
  pending_approval: ["warning", "Awaiting approval"],
  confirmed: ["success", "Confirmed"],
  checked_in: ["info", "Checked in"],
  completed: ["neutral", "Completed"],
  rejected: ["danger", "Rejected"],
  cancelled: ["danger", "Cancelled"],
  no_show: ["danger", "No-show"],
  expired: ["neutral", "Expired"],
};
export function AppointmentStatus({ status }) {
  const [tone, label] = STATUS[status] || ["neutral", status || "Unknown"];
  return <Badge tone={tone}>{label}</Badge>;
}

export default function AppointmentsPage() {
  const { t } = useTranslation();
  const [view, setView] = useState("upcoming");
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  useDocumentTitle(t("appointments.title", "My appointments"));
  const now = new Date().toISOString();
  const query = useQuery({
    queryKey: ["appointments", view, status, page],
    queryFn: ({ signal }) =>
      listAppointments(
        {
          page,
          pageSize: 20,
          startsAfter: view === "upcoming" ? now : undefined,
          startsBefore: view === "past" ? now : undefined,
          status: status || undefined,
        },
        signal,
      ),
    staleTime: 15_000,
  });
  const items = useMemo(() => query.data?.items || [], [query.data]);
  const pages = query.data?.pages || 1;
  return (
    <>
      <PageHeader
        title={t("appointments.title", "My appointments")}
        description={t(
          "appointments.subtitle",
          "Review upcoming visits and your appointment history.",
        )}
      />
      <div className="appointment-toolbar">
        <div
          className="appointment-tabs"
          role="group"
          aria-label={t("appointments.filter", "Appointment filter")}
        >
          {[
            ["upcoming", t("appointments.upcoming", "Upcoming")],
            ["past", t("appointments.past", "Past")],
            ["all", t("appointments.all", "All appointments")],
          ].map(([value, label]) => (
            <Button
              key={value}
              size="sm"
              variant={view === value ? "primary" : "glass"}
              onClick={() => {
                setView(value);
                setPage(1);
              }}
            >
              {label}
            </Button>
          ))}
        </div>
        <label className="appointment-status-filter">
          <span>{t("appointments.statusFilter", "Status")}</span>
          <select
            className="input"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">
              {t("appointments.allStatuses", "All statuses")}
            </option>
            {[
              "held",
              "pending_approval",
              "confirmed",
              "checked_in",
              "completed",
              "rejected",
              "cancelled",
              "no_show",
              "expired",
            ].map((value) => (
              <option key={value} value={value}>
                {t(
                  `appointments.statusLabel.${value}`,
                  value.replaceAll("_", " "),
                )}
              </option>
            ))}
          </select>
        </label>
      </div>
      {query.isPending ? (
        <GlassCard>
          <Skeleton height={72} />
          <Skeleton height={72} />
          <Skeleton height={72} />
        </GlassCard>
      ) : query.isError ? (
        <GlassCard>
          <ErrorAlert error={query.error} />
          <Button variant="glass" onClick={() => query.refetch()}>
            {t("common.retry", "Retry")}
          </Button>
        </GlassCard>
      ) : items.length === 0 ? (
        <GlassCard>
          <EmptyState
            icon="calendar"
            title={t("appointments.emptyTitle", "No appointments found")}
          >
            {view === "upcoming"
              ? t(
                  "appointments.emptyUpcoming",
                  "You do not have any upcoming appointments.",
                )
              : t(
                  "appointments.emptyPast",
                  "There are no appointments in this view yet.",
                )}
          </EmptyState>
          <div className="form__actions">
            <Link className="button" to="/app/book">
              {t("appointments.book", "Book an appointment")}
            </Link>
          </div>
        </GlassCard>
      ) : (
        <>
          <div className="appointment-list">
            {items.map((item) => (
              <GlassCard key={item.id} className="appointment-card">
                <div className="appointment-card__top">
                  <div>
                    <h2>
                      {item.service_name ||
                        t("appointments.clinicVisit", "Clinic visit")}
                    </h2>
                    <p>{formatDateTime(item.starts_at, item.timezone)}</p>
                  </div>
                  <AppointmentStatus status={item.status} />
                </div>
                <dl className="details details--compact">
                  <div>
                    <dt>{t("appointments.doctor", "Doctor")}</dt>
                    <dd>{item.doctor_name || "—"}</dd>
                  </div>
                  <div>
                    <dt>{t("appointments.location", "Location")}</dt>
                    <dd>{item.location_name || "—"}</dd>
                  </div>
                </dl>
                <div className="form__actions">
                  <Link
                    className="button button--glass"
                    to={`/app/appointments/${item.id}`}
                  >
                    {t("appointments.viewDetails", "View details")}
                  </Link>
                </div>
              </GlassCard>
            ))}
          </div>
          <div className="appointment-pagination">
            <Button
              size="sm"
              variant="glass"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              {t("common.previous", "Previous")}
            </Button>
            <span>
              {t("appointments.page", "Page {{page}} of {{pages}}", {
                page,
                pages,
              })}
            </span>
            <Button
              size="sm"
              variant="glass"
              disabled={page >= pages}
              onClick={() => setPage((value) => value + 1)}
            >
              {t("common.next", "Next")}
            </Button>
          </div>
        </>
      )}
      {query.isError && query.error?.status === 403 && (
        <Alert tone="warning">
          {t(
            "appointments.accessDenied",
            "You do not have permission to view these appointments.",
          )}
        </Alert>
      )}
    </>
  );
}
