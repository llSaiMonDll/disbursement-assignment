// "Cartoon Sticker" motion theme — bright, bouncy, เด้งๆ ดึ๋งๆ.
export const FX = {
  ink: "#22223B", // dark plum ink (borders / hard shadows)
  sun: "#FFD166", // cheerful yellow
  sunDeep: "#FFB703",
  coral: "#EF476F", // playful red-pink (reject)
  coralDeep: "#D62828",
  mint: "#06D6A0", // teal green (success)
  mintDeep: "#05A77D",
  sky: "#4CC9F0", // bright blue
  skyDeep: "#219EBC",
  grape: "#9B5DE5", // purple accent
  paper: "#FFFDF6", // warm card background
  blush: "#FFE3EC",
} as const;

// --- Springs (all deliberately overshooty for the boing feel) ---
/** Big cartoon overshoot. */
export const boing = { type: "spring", stiffness: 480, damping: 9, mass: 1 } as const;
/** Loose jelly wobble. */
export const jelly = { type: "spring", stiffness: 320, damping: 7 } as const;
/** Quick pop with a little bounce. */
export const pop = { type: "spring", stiffness: 650, damping: 13 } as const;

// --- Cartoon sticker styling helpers (thick ink border + hard offset shadow) ---
export const sticker = "border-[3px] border-[#22223B] shadow-[5px_5px_0_0_#22223B]";
export const stickerSm = "border-2 border-[#22223B] shadow-[3px_3px_0_0_#22223B]";

/** Jelly squash-and-stretch wobble keyframes. */
export const jellyWobble: { rotate: number[]; scale: number[] } = {
  rotate: [0, -8, 8, -5, 5, -2, 0],
  scale: [1, 1.07, 0.95, 1.04, 0.98, 1],
};

/** Squash & stretch on press (cartoon button). */
export const squash: { scale: number[]; transition: { duration: number; ease: "easeOut" } } = {
  scale: [1, 1.25, 0.7, 1.15, 0.92, 1],
  transition: { duration: 0.5, ease: "easeOut" },
};
