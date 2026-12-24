import { Box, keyframes } from "@mui/material";

const fall = keyframes({
  "0%": { opacity: 1, transform: "translate(0, 0) rotate(0) scale(0.4)" },
  "30%": {
    opacity: 1,
    transform: "translate(var(--burst-x), var(--burst-y)) rotate(var(--turn))",
  },
  "100%": {
    opacity: 0,
    transform:
      "translate(calc(var(--burst-x) * 1.25), calc(var(--burst-y) + 70vh)) rotate(calc(var(--turn) * 4))",
  },
});

const COLORS = ["gold.main", "home.light", "hero.text", "away.light"] as const;

/** Spread evenly around the burst, so it needs no randomness while rendering. */
const PIECES = Array.from({ length: 44 }, (_, index) => {
  const angle = index * 2.399963;
  const reach = 90 + ((index * 53) % 190);
  return {
    x: Math.cos(angle) * reach * 1.4,
    y: Math.sin(angle) * reach - 70,
    turn: 120 + ((index * 97) % 300),
    delay: (index * 29) % 180,
    color: COLORS[index % COLORS.length],
  };
});

/** One burst of paper from the middle of its box. Decoration only. */
export default function Confetti() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "absolute",
        left: "50%",
        top: "40%",
        pointerEvents: "none",
        "@media (prefers-reduced-motion: reduce)": { display: "none" },
      }}
    >
      {PIECES.map((piece, index) => (
        <Box
          key={index}
          style={
            {
              "--burst-x": `${piece.x}px`,
              "--burst-y": `${piece.y}px`,
              "--turn": `${piece.turn}deg`,
            } as React.CSSProperties
          }
          sx={{
            position: "absolute",
            width: 8,
            height: 13,
            borderRadius: "2px",
            bgcolor: piece.color,
            opacity: 0,
            animation: `${fall} 2.2s cubic-bezier(0.2, 0.7, 0.3, 1) ${piece.delay}ms`,
          }}
        />
      ))}
    </Box>
  );
}
