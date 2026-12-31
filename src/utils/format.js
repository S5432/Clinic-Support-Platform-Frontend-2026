/** The API sends UTC ISO-8601. If a value arrives without a zone designator, treat it as UTC (not local). */
export function parseUtc(value) {
  if (!value) return null;
  const hasZone = /[zZ]$|[+-]\d{2}:?\d{2}$/.test(value);
  const date = new Date(hasZone ? value : `${value}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

const dateFmt = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const dateTimeFmt = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});
const relFmt = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

export function formatDate(value) {
  const d = parseUtc(value);
  return d ? dateFmt.format(d) : "-";
}

export function formatDateTime(value) {
  const d = parseUtc(value);
  return d ? dateTimeFmt.format(d) : "-";
}

export function formatRelative(value) {
  const d = parseUtc(value);
  if (!d) return "-";
  const seconds = Math.round((d.getTime() - Date.now()) / 1000);
  const steps = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of steps) {
    if (Math.abs(seconds) >= size)
      return relFmt.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

export function displayName(user) {
  if (!user) return "";
  return user.full_name?.trim() || user.email.split("@")[0];
}

export function firstName(user) {
  return displayName(user).split(/\s+/)[0];
}

export function initials(user) {
  const name = user?.full_name?.trim();
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    return (
      (parts[0]?.[0] ?? "") +
      (parts.length > 1 ? parts[parts.length - 1][0] : "")
    ).toUpperCase();
  }
  return (user?.email?.[0] ?? "?").toUpperCase();
}

export function formatNumber(n) {
  return new Intl.NumberFormat().format(n ?? 0);
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m}m ${r}s` : `${m}m`;
}
