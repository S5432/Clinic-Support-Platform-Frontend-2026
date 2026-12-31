import {
  Timer,
  Hourglass,
  CalendarCheck,
  UserCheck,
  CircleCheck,
  CircleX,
  UserX,
  ClockAlert,
} from "lucide-react";
import { useTranslation } from "react-i18next";

const statusMap = {
  held: ["Held", "amber", Timer],
  pending_approval: ["Pending approval", "iris", Hourglass],
  confirmed: ["Confirmed", "teal", CalendarCheck],
  checked_in: ["Checked in", "aqua", UserCheck],
  completed: ["Completed", "green", CircleCheck],
  rejected: ["Rejected", "gray", CircleX],
  cancelled: ["Cancelled", "gray", CircleX],
  no_show: ["No show", "coral", UserX],
  expired: ["Expired", "gray", ClockAlert],
};

export default function StatusBadge({ status, label }) {
  const { t } = useTranslation();
  const [defaultLabel, tone, Icon] = statusMap[status] || [
    status || "Unknown",
    "gray",
    CircleX,
  ];
  return (
    <span className={`ds-status ds-status--${tone}`}>
      <Icon size={14} aria-hidden="true" />
      <span>{label || t(`status.${status}`, defaultLabel)}</span>
    </span>
  );
}
