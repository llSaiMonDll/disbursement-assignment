"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";

/** Sticker-style reject badge that wobbles side-to-side ("no no no"). */
export function XWobble({ size = 64 }: { size?: number }) {
  return (
    <motion.div
      className="flex items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        backgroundColor: FX.coral,
        border: `3px solid ${FX.ink}`,
        boxShadow: `4px 4px 0 0 ${FX.ink}`,
      }}
      initial={{ scale: 0, rotate: 0 }}
      animate={{ scale: [0, 1.2, 0.9, 1.05, 1], rotate: [0, -14, 14, -10, 10, -5, 0] }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 52 52">
        <motion.path
          d="M16 16 L36 36"
          stroke="#fff"
          strokeWidth="7"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.18, delay: 0.1 }}
        />
        <motion.path
          d="M36 16 L16 36"
          stroke="#fff"
          strokeWidth="7"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.18, delay: 0.28 }}
        />
      </svg>
    </motion.div>
  );
}
