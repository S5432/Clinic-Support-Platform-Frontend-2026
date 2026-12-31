import {
  LayoutDashboard,
  CalendarDays,
  LifeBuoy,
  CircleHelp,
  Bell,
  UserRound,
  ClipboardList,
  AlertTriangle,
  Users,
  BookOpen,
  Stethoscope,
  MapPin,
  ShieldCheck,
  Rocket,
  Building2,
  Wrench,
  Clock3,
} from "lucide-react";

export const WORKSPACES = {
  patient: {
    label: "Patient",
    base: "/app",
    icon: UserRound,
    items: [
      {
        labelKey: "nav.dashboard",
        to: "/app",
        icon: LayoutDashboard,
        end: true,
      },
      { labelKey: "nav.book", to: "/app/book", icon: CalendarDays },
      {
        labelKey: "nav.appointments",
        to: "/app/appointments",
        icon: ClipboardList,
      },
      { labelKey: "nav.support", to: "/app/support", icon: LifeBuoy },
      { labelKey: "nav.help", to: "/app/help", icon: CircleHelp },
      { labelKey: "nav.notifications", to: "/app/notifications", icon: Bell },
      { labelKey: "nav.profile", to: "/account", icon: UserRound },
    ],
  },
  staff: {
    label: "Staff",
    base: "/staff",
    icon: Users,
    items: [
      {
        labelKey: "nav.dashboard",
        to: "/staff",
        icon: LayoutDashboard,
        end: true,
      },
      {
        labelKey: "nav.appointments",
        to: "/staff/appointments",
        icon: CalendarDays,
      },
      { labelKey: "nav.requests", to: "/staff/requests", icon: ClipboardList },
      {
        labelKey: "nav.escalations",
        to: "/staff/escalations",
        icon: AlertTriangle,
      },
      { labelKey: "nav.leads", to: "/staff/leads", icon: Users },
      { labelKey: "nav.knowledge", to: "/staff/knowledge", icon: BookOpen },
    ],
  },
  doctor: {
    label: "Doctor",
    base: "/doctor",
    icon: Stethoscope,
    items: [
      {
        labelKey: "nav.schedule",
        to: "/doctor",
        icon: CalendarDays,
        end: true,
      },
      {
        labelKey: "nav.appointments",
        to: "/doctor/appointments",
        icon: ClipboardList,
      },
      {
        labelKey: "nav.escalations",
        to: "/doctor/escalations",
        icon: AlertTriangle,
      },
      { labelKey: "nav.leads", to: "/doctor/leads", icon: Users },
      { labelKey: "nav.knowledge", to: "/doctor/knowledge", icon: BookOpen },
    ],
  },
  admin: {
    label: "Admin",
    base: "/admin",
    icon: ShieldCheck,
    items: [
      {
        labelKey: "nav.dashboard",
        to: "/admin",
        icon: LayoutDashboard,
        end: true,
      },
      { labelKey: "nav.clinic", to: "/admin/clinic", icon: Building2 },
      { labelKey: "nav.services", to: "/admin/services", icon: Wrench },
      { labelKey: "nav.schedules", to: "/admin/schedules", icon: Clock3 },
      { labelKey: "nav.users", to: "/admin/users", icon: Users },
      { labelKey: "nav.roles", to: "/admin/roles", icon: ShieldCheck },
      { labelKey: "nav.knowledge", to: "/admin/knowledge", icon: BookOpen },
      { labelKey: "nav.privacy", to: "/admin/privacy", icon: MapPin },
      { labelKey: "nav.launch", to: "/admin/launch", icon: Rocket },
    ],
  },
};

export function getUserWorkspaces(user) {
  const roles = Array.isArray(user?.roles) ? user.roles : [];
  const normalized = new Set(
    roles.map((role) =>
      String(
        typeof role === "string"
          ? role
          : (role?.name ?? role?.code ?? role?.role_name ?? role?.role ?? ""),
      ).toLowerCase(),
    ),
  );
  const result = [];
  if (normalized.has("patient")) result.push("patient");
  if (normalized.has("staff")) result.push("staff");
  if (normalized.has("doctor")) result.push("doctor");
  if (normalized.has("admin") || normalized.has("super_admin"))
    result.push("admin");
  // Legacy admin accounts may only expose is_admin; do not infer other clinical roles.
  if (!result.length && user?.is_admin) result.push("admin");
  if (!result.length) result.push("patient");
  return result;
}

export function getActiveWorkspace(pathname, user) {
  const available = getUserWorkspaces(user);
  const match = available.find(
    (key) =>
      pathname === WORKSPACES[key].base ||
      pathname.startsWith(`${WORKSPACES[key].base}/`),
  );
  return match || available[0] || "patient";
}
