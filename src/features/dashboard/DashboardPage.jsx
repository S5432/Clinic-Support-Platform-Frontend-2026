import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../auth/AuthContext.jsx";
import { FEATURES } from "../../config/features.js";
import { listUsers } from "../../api/adminUsers.js";
import { getReadiness } from "../../api/health.js";
import { getPatientDashboard } from "../../api/booking.js";
import { adminKeys } from "../admin/queries.js";
import { useDocumentTitle } from "../../hooks/useDocumentTitle.js";
import { firstName, formatDate, formatNumber } from "../../utils/format.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import GlassCard from "../../components/ui/GlassCard.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Skeleton from "../../components/ui/Skeleton.jsx";
import Alert from "../../components/ui/Alert.jsx";
import Icon from "../../components/ui/Icon.jsx";
import { ButtonLink } from "../../components/ui/Button.jsx";
import DayLine from "../../design-system/components/DayLine.jsx";
import { getActiveWorkspace } from "../../design-system/navigation/workspaces.js";

// Each tile asks the list endpoint for one row and reads `total` - no extra backend endpoint needed.
const TILES = [
  {
    key: "total",
    label: "Total users",
    icon: "users",
    filter: {},
    link: "/admin/users",
  },
  {
    key: "active",
    label: "Active",
    icon: "activity",
    filter: { is_active: true },
    link: "/admin/users?status=active",
  },
  {
    key: "unverified",
    label: "Awaiting email verification",
    icon: "mail",
    filter: { is_verified: false },
    link: "/admin/users?verified=unverified",
  },
  {
    key: "admins",
    label: "Admins",
    icon: "shield",
    filter: { role: "admin" },
    link: "/admin/users?role=admin",
  },
];

function StatTile({ tile }) {
  const query = useQuery({
    queryKey: [...adminKeys.stats, tile.key],
    queryFn: ({ signal }) =>
      listUsers({ ...tile.filter, page: 1, page_size: 1 }, signal),
    staleTime: 30_000,
  });
  return (
    <Link to={tile.link} className="glass stat">
      <span className="stat__icon">
        <Icon name={tile.icon} size={20} />
      </span>
      <span className="stat__value">
        {query.isPending ? (
          <Skeleton width={56} height={30} />
        ) : query.isError ? (
          "–"
        ) : (
          formatNumber(query.data.total)
        )}
      </span>
      <span className="stat__label">{tile.label}</span>
    </Link>
  );
}

function SystemStatus() {
  const query = useQuery({
    queryKey: ["health", "ready"],
    queryFn: ({ signal }) => getReadiness(signal),
    refetchInterval: 30_000,
  });
  const data = query.data;
  const ready = data?.status === "ready";

  return (
    <GlassCard title="System status" description="Checked every 30 seconds.">
      {query.isPending ? (
        <Skeleton width={200} height={22} />
      ) : query.isError ? (
        <Alert tone="warning">Couldn’t check the system status.</Alert>
      ) : (
        <>
          <p className="status-line">
            <Badge tone={ready ? "success" : "danger"} dot>
              {ready
                ? "All systems operational"
                : data.status === "unreachable"
                  ? "Can’t reach the API"
                  : "A service is down"}
            </Badge>
          </p>
          <dl className="details details--compact">
            <div>
              <dt>Database</dt>
              <dd>
                <Badge
                  tone={data.database === "connected" ? "success" : "danger"}
                >
                  {data.database}
                </Badge>
              </dd>
            </div>
            <div>
              <dt>Cache</dt>
              <dd>
                <Badge tone={data.redis === "connected" ? "success" : "danger"}>
                  {data.redis}
                </Badge>
              </dd>
            </div>
          </dl>
        </>
      )}
    </GlassCard>
  );
}

export default function DashboardPage({ workspace: forcedWorkspace } = {}) {
  const { t } = useTranslation();
  useDocumentTitle(t("dashboard.title", "Dashboard"));
  const { user, isAdmin: isAdminRole } = useAuth();
  const { pathname } = useLocation();
  const workspace = forcedWorkspace || getActiveWorkspace(pathname, user);
  const isAdmin = isAdminRole && FEATURES.adminUsers;
  const patientDashboard = useQuery({
    queryKey: ["patient-dashboard"],
    queryFn: ({ signal }) => getPatientDashboard(signal),
    enabled: workspace === "patient",
    staleTime: 30_000,
  });
  const patientMetrics = patientDashboard.data?.metrics || {};

  return (
    <>
      <PageHeader
        title={
          workspace === "patient"
            ? t("dashboard.patientTitle", "Patient dashboard")
            : `Welcome back, ${firstName(user)}`
        }
        description={
          workspace === "patient"
            ? t(
                "dashboard.patientDescription",
                "Your appointments and clinic care at a glance.",
              )
            : "Here’s where things stand."
        }
      />
      {workspace === "patient" ? (
        <>
          <section
            className="stats"
            aria-label={t(
              "dashboard.patientSummary",
              "Patient appointment summary",
            )}
          >
            <div className="glass stat">
              <span className="stat__value">
                {patientDashboard.isPending
                  ? "—"
                  : (patientMetrics.appointments?.total ?? 0)}
              </span>
              <span className="stat__label">
                {t("dashboard.totalAppointments", "Total appointments")}
              </span>
            </div>
            <div className="glass stat">
              <span className="stat__value">
                {patientDashboard.isPending
                  ? "—"
                  : (patientMetrics.appointments?.upcoming ?? 0)}
              </span>
              <span className="stat__label">
                {t("dashboard.upcomingVisits", "Upcoming visits")}
              </span>
            </div>
          </section>
          {patientDashboard.isError && (
            <Alert tone="warning">
              {t(
                "dashboard.summaryError",
                "Couldn’t load your appointment summary. You can still book a visit.",
              )}
            </Alert>
          )}
          <div className="form__actions">
            <ButtonLink to="/app/book" icon={<Icon name="grid" size={17} />}>
              {t("dashboard.bookAppointment", "Book an appointment")}
            </ButtonLink>
            <ButtonLink to="/app/appointments" variant="glass">
              {t("dashboard.viewAppointments", "View appointments")}
            </ButtonLink>
          </div>
        </>
      ) : (
        <DayLine
          title={
            workspace === "admin"
              ? "Clinic day"
              : workspace === "doctor"
                ? "Your appointments today"
                : "Assigned team day"
          }
        />
      )}

      {isAdmin && (
        <section aria-label="User statistics" className="stats">
          {TILES.map((tile) => (
            <StatTile key={tile.key} tile={tile} />
          ))}
        </section>
      )}

      <div className="grid grid--2">
        <GlassCard title="Your account">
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
              <dt>Member since</dt>
              <dd>{formatDate(user.created_at)}</dd>
            </div>
          </dl>
          <div className="form__actions">
            <ButtonLink
              to="/account"
              variant="glass"
              icon={<Icon name="user" size={17} />}
            >
              Edit profile
            </ButtonLink>
            <ButtonLink
              to="/account/security"
              variant="ghost"
              icon={<Icon name="lock" size={17} />}
            >
              Change password
            </ButtonLink>
          </div>
        </GlassCard>

        {isAdmin ? (
          <SystemStatus />
        ) : (
          <GlassCard
            title="Keep your account safe"
            description="A few things worth knowing."
          >
            <ul className="tips">
              <li>
                <Icon name="key" size={18} />
                <span>Use a password you don’t use anywhere else.</span>
              </li>
              <li>
                <Icon name="logout" size={18} />
                <span>
                  Signed in on a shared device? End all sessions from the
                  Security page.
                </span>
              </li>
            </ul>
          </GlassCard>
        )}
      </div>
    </>
  );
}
