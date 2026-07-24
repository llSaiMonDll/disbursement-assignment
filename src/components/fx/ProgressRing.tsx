"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";

/**
 * Circular progress ring. `spin` makes it an indeterminate loader;
 * otherwise it fills to `progress` (0..1).
 */
export function ProgressRing({
  size = 56,
  stroke = 4,
  progress = 1,
  color = FX.gold,
  spin = false,
}: {
  size?: number;
  stroke?: number;
  progress?: number;
  color?: string;
  spin?: boolean;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="-rotate-90">
      <motion.svg
        width={size}
        height={size}
        animate={spin ? { rotate: 360 } : undefined}
        transition={spin ? { repeat: Infinity, ease: "linear", duration: 1 } : undefined}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(148,163,184,0.22)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: spin ? c * 0.7 : c * (1 - progress) }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />
      </motion.svg>
    </div>
  );
}
