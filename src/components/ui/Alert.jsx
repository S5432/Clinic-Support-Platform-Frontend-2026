import Icon from "./Icon.jsx";

const ICONS = {
  info: "info",
  success: "check-circle",
  warning: "alert",
  danger: "alert",
};

export default function Alert({
  tone = "info",
  title,
  children,
  action,
  reference,
  className = "",
}) {
  return (
    <div
      className={`alert alert--${tone} ${className}`.trim()}
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
    >
      <Icon name={ICONS[tone]} size={20} className="alert__icon" />
      <div className="alert__body">
        {title && <p className="alert__title">{title}</p>}
        {children && <div className="alert__text">{children}</div>}
        {reference && <p className="alert__ref">Reference: {reference}</p>}
        {action && <div className="alert__action">{action}</div>}
      </div>
    </div>
  );
}
