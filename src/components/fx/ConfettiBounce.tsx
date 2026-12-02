"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

const EMOJI = ["🎉", "⭐", "✨", "💰", "✅", "🥳", "💛", "🎊"];

/** Emoji confetti that pops up, then tumbles down with a bounce. */
export function ConfettiBounce({ count = 16 }: { count?: number }) {
  const parts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        emoji: EMOJI[i % EMOJI.length],
        x: (Math.random() - 0.5) * 230,
        peak: -(60 + Math.random() * 80),
        fall: 90 + Math.random() * 60,
        rot: (Math.random() - 0.5) * 360,
        size: 18 + Math.random() * 14,
        delay: Math.random() * 0.12,
      })),
    [count]
  );

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      {parts.map((p) => (
        <motion.span
          key={p.id}
          className="absolute"
          style={{ fontSize: p.size }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0, rotate: 0 }}
          animate={{
            x: [0, p.x * 0.6, p.x],
            y: [0, p.peak, p.fall],
            opacity: [0, 1, 1, 0],
            scale: [0, 1.3, 1, 0.8],
            rotate: [0, p.rot * 0.5, p.rot],
          }}
          transition={{ duration: 1.1, delay: p.delay, times: [0, 0.35, 1], ease: ["easeOut", "easeIn"] }}
        >
          {p.emoji}
        </motion.span>
      ))}
    </div>
  );
}
