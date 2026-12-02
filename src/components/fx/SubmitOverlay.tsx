"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";
import { ProgressHopper } from "./ProgressHopper";

const FLOATERS = ["💸", "📄", "✈️", "⭐", "💰", "🎈"];

/** A friendly document character with googly eyes — wiggles while the request flies off. */
function DocFace({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 100 120" fill="none">
      <rect x="10" y="6" width="80" height="108" rx="12" fill={FX.paper} stroke={FX.ink} strokeWidth="4" />
      <path d="M28 30 h44 M28 40 h30" stroke={FX.ink} strokeWidth="3" strokeLinecap="round" opacity="0.2" />
      {/* eyes with darting pupils */}
      <circle cx="38" cy="62" r="9" fill="#fff" stroke={FX.ink} strokeWidth="3" />
      <circle cx="62" cy="62" r="9" fill="#fff" stroke={FX.ink} strokeWidth="3" />
      <motion.circle
        cy="63"
        r="3.5"
        fill={FX.ink}
        animate={{ cx: [38, 43, 38] }}
        transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
      />
      <motion.circle
        cy="63"
        r="3.5"
        fill={FX.ink}
        animate={{ cx: [62, 67, 62] }}
        transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
      />
      {/* smile + blush */}
      <path d="M38 82 Q50 94 62 82" stroke={FX.ink} strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="27" cy="76" r="5" fill={FX.coral} opacity="0.4" />
      <circle cx="73" cy="76" r="5" fill={FX.coral} opacity="0.4" />
    </svg>
  );
}

/** Bright, silly submit scene: wiggly doc character + hopping DRAFT->SUBMITTED bar. */
export function SubmitOverlay() {
  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-8 overflow-hidden px-6"
      style={{ background: `linear-gradient(160deg, ${FX.sun} 0%, #FFE8A3 55%, ${FX.blush} 100%)` }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {FLOATERS.map((f, i) => (
        <motion.span
          key={i}
          className="absolute select-none text-4xl opacity-60"
          style={{ left: `${8 + i * 15}%`, top: `${12 + (i % 3) * 26}%` }}
          animate={{ y: [0, -24, 0], rotate: [-12, 12, -12] }}
          transition={{ repeat: Infinity, duration: 2.2 + i * 0.3, ease: "easeInOut", delay: i * 0.2 }}
        >
          {f}
        </motion.span>
      ))}

      <motion.div
        animate={{ rotate: [-6, 6, -6], y: [0, -12, 0] }}
        transition={{ repeat: Infinity, duration: 1.3, ease: "easeInOut" }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.3, 0.9, 1.1, 1] }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <DocFace size={110} />
        </motion.div>
      </motion.div>

      <div className="w-full max-w-xs">
        <div className="mb-3 flex justify-between text-sm font-extrabold tracking-[0.2em]" style={{ color: FX.ink }}>
          <span>DRAFT</span>
          <span>SUBMITTED</span>
        </div>
        <ProgressHopper label="🚀" />
      </div>

      <motion.p
        className="text-lg font-extrabold"
        style={{ color: FX.ink }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ repeat: Infinity, duration: 0.9 }}
      >
        กำลังส่งคำขอเบิกจ่าย… ฮึบ! 💪
      </motion.p>
    </motion.div>
  );
}
