"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";

/** Self-drawing SVG "X" — two strokes draw in sequence. */
export function XDraw({
  size = 48,
  color = FX.red,
  duration = 0.3,
}: {
  size?: number;
  color?: string;
  duration?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 52 52" className="drop-shadow">
      <motion.circle
        cx="26"
        cy="26"
        r="24"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.35 }}
        transition={{ duration: duration * 0.7, ease: "easeOut" }}
      />
      <motion.path
        d="M17 17 L35 35"
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration, ease: "easeOut", delay: 0.05 }}
      />
      <motion.path
        d="M35 17 L17 35"
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration, ease: "easeOut", delay: duration + 0.02 }}
      />
    </svg>
  );
}
