"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";
import { FlyingDocSpinner } from "./FlyingDocSpinner";

/**
 * Full-screen submit scene: flying-document spinner + a DRAFT -> SUBMITTED
 * progress bar that sweeps left-to-right. Gold on dark navy.
 */
export function SubmitOverlay() {
  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-8 px-6"
      style={{ backgroundColor: "rgba(15,23,42,0.94)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <FlyingDocSpinner size={88} />

      <div className="w-full max-w-xs">
        <div className="mb-2 flex justify-between text-xs font-bold tracking-[0.15em]">
          <motion.span
            style={{ color: FX.goldLight }}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
          >
            DRAFT
          </motion.span>
          <motion.span
            className="text-slate-400"
            initial={{ opacity: 0.4 }}
            animate={{ opacity: [0.4, 1] }}
            transition={{ delay: 1.0, duration: 0.3 }}
          >
            SUBMITTED
          </motion.span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700/70">
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${FX.gold}, ${FX.goldBright})` }}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          />
        </div>
      </div>

      <p className="text-sm text-slate-300">กำลังส่งคำขอเบิกจ่าย…</p>
    </motion.div>
  );
}
