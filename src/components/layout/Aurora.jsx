// The glass surfaces blur whatever is behind them, so the page needs something worth blurring.
export default function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}
