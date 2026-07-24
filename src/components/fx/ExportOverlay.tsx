"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FX, sticker } from "./theme";
import { Odometer } from "./Odometer";
import { CheckPop } from "./CheckPop";
import { ConfettiBounce } from "./ConfettiBounce";

export type ExportPhase = "idle" | "prep" | "bounce" | "done";

function FileBall({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 40 48" fill="none">
      <rect x="4" y="2" width="32" height="44" rx="7" fill={FX.sun} stroke={FX.ink} strokeWidth="3" />
      <path d="M12 14 h16 M12 21 h16 M12 28 h10" stroke={FX.ink} strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
      <text x="20" y="42" textAnchor="middle" fontSize="9" fontWeight="800" fill={FX.ink}>
        CSV
      </text>
    </svg>
  );
}

/**
 * Export scene: the file squishes in place while preparing, then bounces like a
 * ball (squash & stretch on every landing) into the tray, the row count ticks up,
 * and a big check pops with emoji confetti.
 */
export function ExportOverlay({ phase, count }: { phase: ExportPhase; count: number }) {
  return (
    <AnimatePresence>
      {phase !== "idle" && (
        <motion.div
          className="fixed inset-0 z-[75] flex items-center justify-center px-6"
          style={{ backgroundColor: "rgba(34,34,59,0.55)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className={`relative w-80 rounded-3xl p-8 ${sticker}`}
            style={{ backgroundColor: FX.paper }}
            initial={{ scale: 0.7, rotate: -4 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0.8, opacity: 0, rotate: 3 }}
            transition={{ type: "spring", stiffness: 400, damping: 14 }}
          >
            <div className="flex flex-col items-center gap-5">
              {/* stage */}
              <div className="relative flex h-36 w-full items-start justify-center">
                {phase === "prep" && (
                  <motion.div animate={{ scaleY: [1, 0.8, 1], scaleX: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.5 }}>
                    <FileBall />
                    <motion.p className="mt-1 text-center text-xs font-bold" style={{ color: FX.ink }}>
                      .csv
                    </motion.p>
                  </motion.div>
                )}

                {phase === "bounce" && (
                  <motion.div
                    initial={{ y: -40, scaleX: 1, scaleY: 1, rotate: -12 }}
                    animate={{
                      y: [-40, 74, 34, 74, 56, 74],
                      scaleY: [1, 0.55, 1.1, 0.65, 1.05, 0.8],
                      scaleX: [1, 1.4, 0.9, 1.3, 0.95, 1.1],
                      rotate: [-12, 6, -6, 4, -2, 0],
                    }}
                    transition={{
                      duration: 1.1,
                      times: [0, 0.3, 0.5, 0.72, 0.86, 1],
                      ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn"],
                    }}
                  >
                    <FileBall />
                  </motion.div>
                )}

                {phase === "done" && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ConfettiBounce count={14} />
                    <CheckPop size={64} />
                  </div>
                )}
              </div>

              {/* tray */}
              <div className="flex flex-col items-center gap-1">
                <motion.div
                  className="h-2 w-28 rounded-full"
                  style={{ backgroundColor: FX.sun, border: `2px solid ${FX.ink}` }}
                  animate={phase === "bounce" ? { scaleX: [1, 1.3, 1] } : { scaleX: 1 }}
                  transition={{ duration: 0.4, delay: 0.85 }}
                />
                <span className="text-[10px] font-extrabold tracking-[0.25em]" style={{ color: FX.ink, opacity: 0.6 }}>
                  DOWNLOAD TRAY
                </span>
              </div>

              {/* count */}
              <div className="text-center">
                <p className="text-3xl font-extrabold" style={{ color: FX.ink }}>
                  <Odometer value={phase === "prep" ? 0 : count} />{" "}
                  <span className="text-lg font-bold" style={{ color: FX.ink, opacity: 0.7 }}>
                    รายการ
                  </span>
                </p>
                <p className="mt-1 text-sm font-bold" style={{ color: FX.ink, opacity: 0.6 }}>
                  {phase === "prep" ? "กำลังปั้นไฟล์ CSV… 🥟" : phase === "done" ? "เรียบร้อยยย! 🎉" : "ตู้มม! กำลังบันทึก…"}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
