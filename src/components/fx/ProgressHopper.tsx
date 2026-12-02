"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";

/** Progress bar that fills left-to-right while an emoji hops along the edge. */
export function ProgressHopper({
  label = "🚀",
  duration = 1.4,
}: {
  label?: string;
  duration?: number;
}) {
  return (
    <div
      className="relative h-6 rounded-full bg-white"
      style={{ border: `3px solid ${FX.ink}`, boxShadow: `3px 3px 0 0 ${FX.ink}` }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ background: `linear-gradient(90deg, ${FX.sun}, ${FX.sunDeep})` }}
        initial={{ width: "0%" }}
        animate={{ width: "100%" }}
        transition={{ duration, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -top-8"
        initial={{ left: "0%" }}
        animate={{ left: "88%" }}
        transition={{ duration, ease: "easeInOut" }}
      >
        <motion.span
          className="block text-2xl"
          animate={{ y: [0, -16, 0], rotate: [-10, 10, -10] }}
          transition={{ repeat: Infinity, duration: 0.45, ease: "easeInOut" }}
        >
          {label}
        </motion.span>
      </motion.div>
    </div>
  );
}
