export default function Tooltip({ content, children }) {
  return (
    <span
      className="ds-tooltip"
      tabIndex={0}
      title={content}
      data-tooltip={content}
    >
      {children}
    </span>
  );
}
