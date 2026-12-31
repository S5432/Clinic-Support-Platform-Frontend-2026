import { useCallback, useEffect, useState } from "react";

/** Counts down whole seconds. Use for Retry-After / resend cooldowns. */
export function useCountdown() {
  const [endsAt, setEndsAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!endsAt) return undefined;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= endsAt) setEndsAt(0);
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [endsAt]);

  const start = useCallback((seconds) => {
    const s = Number(seconds) || 0;
    if (s > 0) {
      setNow(Date.now());
      setEndsAt(Date.now() + s * 1000);
    }
  }, []);

  const remaining = endsAt ? Math.max(0, Math.ceil((endsAt - now) / 1000)) : 0;
  return { remaining, active: remaining > 0, start };
}
