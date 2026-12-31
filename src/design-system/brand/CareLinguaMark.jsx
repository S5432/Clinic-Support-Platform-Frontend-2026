export function CareLinguaMark({
  size = 40,
  className = "",
  title = "CareLingua",
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={title}
    >
      <path
        d="M8 18.5C8 11.6 13.6 6 20.5 6H23v19H8v-6.5Z"
        fill="var(--teal-600)"
      />
      <path
        d="M40 29.5C40 36.4 34.4 42 27.5 42H25V23h15v6.5Z"
        fill="var(--teal-600)"
      />
      <path
        d="M25 6h2.5C34.4 6 40 11.6 40 18.5V23H25V6Z"
        fill="var(--aqua-200)"
      />
      <path
        d="M23 42h-2.5C13.6 42 8 36.4 8 29.5V25h15v17Z"
        fill="var(--aqua-200)"
      />
      <path
        d="M23 18h2v12h-2zM18 23h12v2H18z"
        fill="var(--canvas)"
        opacity=".92"
      />
    </svg>
  );
}
export default CareLinguaMark;
