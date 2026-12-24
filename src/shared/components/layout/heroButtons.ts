/** The button pair for use on a PitchPanel. */
export const heroSolid = {
  bgcolor: "hero.text",
  color: "hero.bg",
  borderColor: "hero.text",
  "&:hover": { bgcolor: "pitch.subtle", borderColor: "pitch.subtle" },
  "&.Mui-disabled": { bgcolor: "hero.control", color: "hero.textMuted" },
} as const;

export const heroGhost = {
  bgcolor: "hero.control",
  color: "hero.text",
  borderColor: "transparent",
  "&:hover": { bgcolor: "hero.controlHover", borderColor: "transparent" },
  "&.Mui-disabled": { color: "hero.textMuted", borderColor: "transparent" },
} as const;
