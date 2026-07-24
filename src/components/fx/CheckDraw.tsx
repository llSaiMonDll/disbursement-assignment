"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";

/** Self-drawing SVG checkmark (stroke draw-in via pathLength). */
export function CheckDraw({
  size = 48,
  color = FX.emerald,
  duration = 0.45,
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
        transition={{ duration: duration * 0.6, ease: "easeOut" }}
      />
      <motion.path
        d="M14 27 L23 36 L39 18"
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration, ease: "easeOut", delay: duration * 0.2 }}
      />
    </svg>
  );
}
