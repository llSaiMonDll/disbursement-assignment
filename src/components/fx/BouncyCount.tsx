"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

/** Count-up where the number pops (scale pulse) on every tick. */
export function BouncyCount({
  value,
  duration = 0.8,
  className = "",
  color,
}: {
  value: number;
  duration?: number;
  className?: string;
  color?: string;
}) {
  const [display, setDisplay] = useState(0);
  const [key, setKey] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    let last = -1;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - t, 3);
      const rounded = Math.round(value * eased);
      if (rounded !== last) {
        last = rounded;
        setDisplay(rounded);
        setKey((k) => k + 1);
      }
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <motion.span
      key={key}
      className={className}
      style={{ color, display: "inline-block" }}
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.28, 1] }}
      transition={{ duration: 0.16 }}
    >
      {display.toLocaleString()}
    </motion.span>
  );
}
