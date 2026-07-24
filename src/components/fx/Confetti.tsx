"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import { FX } from "./theme";

const COLORS = [FX.gold, FX.goldBright, FX.goldLight, "#FFFFFF"];

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  rotate: number;
}

/** Gold particle burst radiating from the center of its container. ~800ms. */
export function Confetti({ count = 26 }: { count?: number }) {
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = ((360 / count) * i + Math.random() * 18) * (Math.PI / 180);
        const distance = 58 + Math.random() * 74;
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          size: 5 + Math.random() * 6,
          color: COLORS[i % COLORS.length],
          rotate: Math.random() * 360,
        };
      }),
    [count]
  );

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-[1px]"
          style={{ width: p.size, height: p.size * 0.55, backgroundColor: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.35, rotate: p.rotate }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
    </div>
  );
}
