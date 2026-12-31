export default function GlassCard({
  as: Tag = "section",
  title,
  description,
  actions,
  padded = true,
  className = "",
  children,
  ...rest
}) {
  return (
    <Tag
      className={`glass card ${padded ? "" : "card--flush"} ${className}`.trim()}
      {...rest}
    >
      {(title || actions) && (
        <header className="card__header">
          <div>
            {title && <h2 className="card__title">{title}</h2>}
            {description && <p className="card__desc">{description}</p>}
          </div>
          {actions && <div className="card__actions">{actions}</div>}
        </header>
      )}
      {children}
    </Tag>
  );
}
