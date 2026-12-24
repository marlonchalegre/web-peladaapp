import { keyframes } from "@mui/material";

export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  Boolean(window.matchMedia("(prefers-reduced-motion: reduce)")?.matches);

/** Leaves fast and lands softly, like a ball that is being killed dead. */
export const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Goes a little past the mark before it settles. */
export const EASE_SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

// The entrances fill backwards only: once done, no transform is left behind, so
// fixed elements inside keep their place and text stays sharp.

const riseFrames = keyframes({
  from: { opacity: 0, transform: "translateY(18px)" },
});
const popFrames = keyframes({
  from: { opacity: 0, transform: "scale(0.2)" },
});
const rollFrames = keyframes({
  from: { opacity: 0, transform: "translateY(70%) scaleY(1.35)" },
});
const growFrames = keyframes({ from: { transform: "scaleX(0)" } });

/** A block coming up into place. */
export const rise = (delay = 0) =>
  `${riseFrames} 560ms ${EASE_OUT} ${delay}ms backwards`;
/** A token landing on the pitch. */
export const pop = (delay = 0) =>
  `${popFrames} 460ms ${EASE_SPRING} ${delay}ms backwards`;
/** A figure turning over on the scoreboard. */
export const roll = (delay = 0) =>
  `${rollFrames} 520ms ${EASE_OUT} ${delay}ms backwards`;
/** A bar filling from its start. */
export const grow = (delay = 0) =>
  `${growFrames} 800ms ${EASE_OUT} ${delay}ms backwards`;
