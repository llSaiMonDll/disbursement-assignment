// "Corporate Premium" motion theme tokens — gold + dark navy.
export const FX = {
  gold: "#D4AF37",
  goldBright: "#F59E0B",
  goldLight: "#FCD34D",
  navy: "#0F172A",
  navySoft: "#1E293B",
  emerald: "#10B981",
  emeraldDeep: "#059669",
  red: "#EF4444",
  redDeep: "#DC2626",
} as const;

// Firm, decisive spring — used for rejection feedback (not soft/bouncy).
export const firmSpring = { type: "spring", stiffness: 600, damping: 32, mass: 0.8 } as const;
