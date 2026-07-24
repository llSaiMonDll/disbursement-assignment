"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";

/** Toast that drops in like a rubber ball and squashes on landing. */
export function BoingToast({
  tone = "success",
  title,
  subtitle,
}: {
  tone?: "success" | "error";
  title: string;
  subtitle?: string;
}) {
  const bg = tone === "success" ? FX.mint : FX.coral;
  const emoji = tone === "success" ? "🎉" : "😵";
  return (
    <motion.div
      className="fixed left-1/2 top-6 z-[80] flex items-center gap-3 rounded-2xl px-5 py-3"
      style={{
        backgroundColor: bg,
        border: `3px solid ${FX.ink}`,
        boxShadow: `5px 5px 0 0 ${FX.ink}`,
      }}
      initial={{ y: -140, x: "-50%", scaleX: 1, scaleY: 1, opacity: 1 }}
      animate={{
        y: [-140, 0, -22, 0, -8, 0],
        x: "-50%",
        scaleY: [1, 0.65, 1.12, 0.88, 1.05, 1],
        scaleX: [1, 1.35, 0.88, 1.12, 0.96, 1],
      }}
      exit={{ y: -140, x: "-50%", opacity: 0 }}
      transition={{ duration: 0.75, ease: "easeOut", times: [0, 0.4, 0.6, 0.78, 0.9, 1] }}
    >
      <motion.span
        className="text-2xl"
        animate={{ rotate: [0, -16, 16, -10, 0] }}
        transition={{ duration: 0.5, delay: 0.35 }}
      >
        {emoji}
      </motion.span>
      <div className="leading-tight">
        <p className="text-base font-bold" style={{ color: FX.ink }}>
          {title}
        </p>
        {subtitle && (
          <p className="text-sm font-semibold" style={{ color: FX.ink, opacity: 0.75 }}>
            {subtitle}
          </p>
        )}
      </div>
    </motion.div>
  );
}
