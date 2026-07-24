"use client";

import { useEffect, useState } from "react";

/**
 * Numeric count-up with optional golden glow. Eases out (cubic) from 0 to value.
 */
export function CountUp({
  value,
  duration = 0.8,
  className = "",
  glow = false,
  format,
}: {
  value: number;
  duration?: number;
  className?: string;
  glow?: boolean;
  format?: (n: number) => string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  const text = format ? format(display) : Math.round(display).toLocaleString();

  return (
    <span
      className={className}
      style={
        glow
          ? { textShadow: "0 0 14px rgba(212,175,55,0.75), 0 0 4px rgba(245,158,11,0.55)" }
          : undefined
      }
    >
      {text}
    </span>
  );
}
