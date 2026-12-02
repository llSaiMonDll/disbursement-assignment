"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";

/** Sticker-style success badge that pops in with squash & stretch + overshoot. */
export function CheckPop({ size = 64 }: { size?: number }) {
  return (
    <motion.div
      className="flex items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        backgroundColor: FX.mint,
        border: `3px solid ${FX.ink}`,
        boxShadow: `4px 4px 0 0 ${FX.ink}`,
      }}
      initial={{ scale: 0, rotate: -30 }}
      animate={{ scale: [0, 1.35, 0.85, 1.12, 1], rotate: [-30, 12, -6, 3, 0] }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 52 52">
        <motion.path
          d="M13 27 L23 37 L40 17"
          fill="none"
          stroke="#fff"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.3, delay: 0.15, ease: "easeOut" }}
        />
      </svg>
    </motion.div>
  );
}
