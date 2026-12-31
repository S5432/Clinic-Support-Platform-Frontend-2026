export default function DsSkeleton({
  width = "100%",
  height = 16,
  radius = 8,
  className = "",
}) {
  return (
    <span
      className={`ds-skeleton ${className}`.trim()}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}
