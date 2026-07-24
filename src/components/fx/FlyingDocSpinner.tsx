"use client";

import { motion } from "framer-motion";
import { FX } from "./theme";

/** Custom "flying document" loader — a document that floats/banks inside a dashed orbit. Not a plain circle. */
export function FlyingDocSpinner({ size = 64 }: { size?: number }) {
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <motion.div
        className="absolute inset-0 rounded-full border-2 border-dashed"
        style={{ borderColor: "rgba(212,175,55,0.45)" }}
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, ease: "linear", duration: 2.4 }}
      />
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{ y: [0, -8, 0], rotate: [-9, 9, -9] }}
        transition={{ repeat: Infinity, duration: 1.1, ease: "easeInOut" }}
      >
        <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none">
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
      </motion.div>
    </div>
  );
}
