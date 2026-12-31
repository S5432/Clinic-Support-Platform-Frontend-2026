export default function AuthHeading({ title, children, icon }) {
  return (
    <div className="auth-heading">
      {icon && <span className="auth-heading__icon">{icon}</span>}
      <h1 className="auth-heading__title">{title}</h1>
      {children && <p className="auth-heading__text">{children}</p>}
    </div>
  );
}
