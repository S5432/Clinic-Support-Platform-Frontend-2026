import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
export default function DayLine({
  appointments = [],
  startHour = 8,
  endHour = 18,
  now = new Date(),
  title = "Your day",
}) {
  const [current, setCurrent] = useState(now);
  const { t } = useTranslation();
  useEffect(() => {
    const timer = window.setInterval(() => setCurrent(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const start = startHour * 60;
  const end = endHour * 60;
  const percent = (minutes) =>
    Math.min(100, Math.max(0, ((minutes - start) / (end - start)) * 100));
  const nowPosition = percent(current.getHours() * 60 + current.getMinutes());
  const ticks = Array.from(
    { length: Math.floor((endHour - startHour) / 2) + 1 },
    (_, index) => startHour + index * 2,
  );
  return (
    <section className="day-line" aria-label={title}>
      <div className="day-line__head">
        <div>
          <p className="eyebrow">{t("shell.today", "Today").toUpperCase()}</p>
          <h2>{title}</h2>
        </div>
        <span className="day-line__date">
          {current.toLocaleDateString(undefined, {
            weekday: "long",
            month: "short",
            day: "numeric",
          })}
        </span>
      </div>
      <div className="day-line__timeline">
        <div
          className="day-line__rail"
          style={{ "--now-position": `${nowPosition}%` }}
        >
          <div className="day-line__track" />
          <div
            className="day-line__now"
            role="img"
            aria-label={`Current time ${current.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
          >
            <span>{t("shell.now", "NOW")}</span>
          </div>
          {appointments.map((appointment) => (
            <span
              key={appointment.id}
              className="day-line__appointment"
              style={{
                left: `${percent(appointment.minutes)}%`,
                "--appointment-position": `${percent(appointment.minutes)}%`,
              }}
              title={appointment.label}
            />
          ))}
        </div>
        <div className="day-line__ticks">
          {ticks.map((hour) => (
            <span
              key={hour}
              style={{ "--tick-position": `${percent(hour * 60)}%` }}
            >
              {String(hour).padStart(2, "0")}:00
            </span>
          ))}
        </div>
      </div>
      <p className="day-line__empty">
        {t(
          "shell.dayLineEmpty",
          "Your schedule and appointments will appear here.",
        )}
      </p>
    </section>
  );
}
