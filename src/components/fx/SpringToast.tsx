"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";

/** Toast that springs up from the bottom of the viewport. Mount/unmount via AnimatePresence. */
export function SpringToast({
  tone = "success",
  title,
  subtitle,
}: {
  tone?: "success" | "error";
  title: string;
  subtitle?: string;
}) {
  const accent = tone === "success" ? FX.emerald : FX.red;
  return (
    <motion.div
      className="fixed bottom-6 left-1/2 z-[80] flex items-center gap-3 rounded-xl px-5 py-3 shadow-2xl"
      style={{ backgroundColor: FX.navy, border: `1px solid ${accent}66` }}
      initial={{ y: 90, x: "-50%", opacity: 0, scale: 0.9 }}
      animate={{ y: 0, x: "-50%", opacity: 1, scale: 1 }}
      exit={{ y: 50, x: "-50%", opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 520, damping: 30 }}
    >
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }}
      />
      <div className="leading-tight">
        <p className="text-sm font-semibold text-white">{title}</p>
        {subtitle && <p className="text-xs text-slate-300">{subtitle}</p>}
      </div>
    </motion.div>
  );
}
