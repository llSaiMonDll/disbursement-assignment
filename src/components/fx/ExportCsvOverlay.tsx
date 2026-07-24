"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FX } from "./theme";
import { ProgressRing } from "./ProgressRing";
import { Odometer } from "./Odometer";
import { CheckDraw } from "./CheckDraw";

export type ExportPhase = "idle" | "prep" | "fly" | "done";

function DocIcon({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="drop-shadow">
      <path
        d="M6 2h8l4 4v16H6z"
        fill={FX.goldLight}
        stroke={FX.gold}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M14 2v4h4" fill="none" stroke={FX.gold} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 12h6M9 15h6M9 18h4" stroke={FX.navy} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * CSV export scene: progress ring spins while the file is prepared, then the
 * file icon falls (physics-based) into the download tray, the row count ticks
 * up odometer-style, and a green check flashes before it fades.
 */
export function ExportCsvOverlay({ phase, count }: { phase: ExportPhase; count: number }) {
  return (
    <AnimatePresence>
      {phase !== "idle" && (
        <motion.div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/45 px-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative w-72 rounded-2xl p-8 shadow-2xl"
            style={{ backgroundColor: FX.navy, border: `1px solid ${FX.gold}44` }}
            initial={{ scale: 0.9, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
          >
            <div className="flex flex-col items-center gap-5">
              {/* stage */}
              <div className="relative flex h-32 w-full items-start justify-center">
                {phase === "prep" && (
                  <div className="relative flex items-center justify-center">
                    <ProgressRing size={76} stroke={5} spin color={FX.gold} />
                    <div className="absolute">
                      <DocIcon size={30} />
                    </div>
                  </div>
                )}

                {(phase === "fly" || phase === "done") && (
                  <motion.div
                    initial={{ y: 0, x: 0, rotate: 0, opacity: 1 }}
                    animate={
                      phase === "fly"
                        ? { y: [0, -16, 98], x: [0, 8, 0], rotate: [0, -14, 10], opacity: 1 }
                        : { y: 98, opacity: 0 }
                    }
                    transition={
                      phase === "fly"
                        ? { duration: 0.9, times: [0, 0.32, 1], ease: ["easeOut", "easeIn"] }
                        : { duration: 0.3 }
                    }
                  >
                    <DocIcon size={30} />
                  </motion.div>
                )}

                {phase === "done" && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: [0.4, 1.15, 1], opacity: [0, 1, 1] }}
                    transition={{ duration: 0.5 }}
                  >
                    <CheckDraw size={58} color={FX.emerald} duration={0.4} />
                  </motion.div>
                )}
              </div>

              {/* download tray */}
              <div className="flex flex-col items-center gap-1">
                <motion.div
                  className="h-1.5 w-24 rounded-full"
                  style={{ backgroundColor: `${FX.gold}55` }}
                  animate={phase === "fly" ? { scaleX: [1, 1.25, 1] } : { scaleX: 1 }}
                  transition={{ duration: 0.4, delay: 0.75 }}
                />
                <span className="text-[10px] font-semibold tracking-[0.2em] text-slate-400">
                  DOWNLOAD TRAY
                </span>
              </div>

              {/* odometer count */}
              <div className="text-center">
                <p className="text-2xl font-bold text-white">
                  <Odometer value={phase === "prep" ? 0 : count} />{" "}
                  <span className="text-base font-medium text-slate-300">รายการ</span>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {phase === "prep"
                    ? "กำลังเตรียมไฟล์ CSV…"
                    : phase === "done"
                      ? "ดาวน์โหลดเรียบร้อย"
                      : "กำลังบันทึกไฟล์…"}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
