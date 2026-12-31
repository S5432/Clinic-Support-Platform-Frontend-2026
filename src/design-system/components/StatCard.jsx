import GlassSurface from "./GlassSurface.jsx";
export default function StatCard({ label, value, detail, icon: Icon, href }) {
  const Tag = href ? "a" : "article";
  return (
    <GlassSurface
      as={Tag}
      tone="card"
      className={`ds-stat ${href ? "ds-stat--link" : ""}`}
      href={href}
    >
      <div className="ds-stat__top">
        <span>{label}</span>
        {Icon && <Icon size={19} aria-hidden="true" />}
      </div>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </GlassSurface>
  );
}
