"use client";

import { motion } from "framer-motion";

function Digit({ value }: { value: string }) {
  if (!/[0-9]/.test(value)) {
    return <span className="inline-block">{value}</span>;
  }
  const n = Number(value);
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden align-bottom">
      <motion.span
        className="absolute left-0 top-0 flex flex-col"
        initial={false}
        animate={{ y: `-${n}em` }}
        transition={{ type: "spring", stiffness: 210, damping: 24 }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <span key={d} className="block h-[1em] text-center leading-[1em]">
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/** Odometer-style rolling-digit count. Non-digit chars (commas) render statically. */
export function Odometer({ value, className = "" }: { value: number; className?: string }) {
  const str = value.toLocaleString();
  return (
    <span className={className}>
      {str.split("").map((ch, i) => (
        <Digit key={i} value={ch} />
      ))}
    </span>
  );
}
