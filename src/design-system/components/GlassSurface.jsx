export default function GlassSurface({
  as: Tag = "section",
  tone = "card",
  className = "",
  children,
  ...props
}) {
  return (
    <Tag
      className={`glass-surface glass-surface--${tone} ${className}`.trim()}
      {...props}
    >
      {children}
    </Tag>
  );
}
