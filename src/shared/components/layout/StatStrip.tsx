import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import { roll } from "../../utils/motion";

export interface StatItem {
  key: string;
  label: ReactNode;
  value: ReactNode;
  tone?: "default" | "positive" | "negative";
  testId?: string;
}

const TONE = {
  default: "inherit",
  positive: "primary.main",
  negative: "error.main",
} as const;

/** Width of a condensed figure, as a share of its size. */
const FIGURE_WIDTH = 0.52;
/** Padding and air around the figure inside its column. */
const COLUMN_AIR = 26;

const lengthOf = (value: ReactNode) =>
  typeof value === "string" || typeof value === "number"
    ? String(value).length
    : 4;

interface StatStripProps {
  items: StatItem[];
  /** `hero` for use on a PitchPanel. */
  surface?: "paper" | "hero";
  columns?: number;
}

/** A row of figures set like shirt numbers, turning over as they arrive. */
export default function StatStrip({
  items,
  surface = "paper",
  columns,
}: StatStripProps) {
  const hero = surface === "hero";
  const perRow = columns ?? items.length;
  // The longest figure sets the size of all, so none is ever cut.
  const longest = Math.max(1, ...items.map(({ value }) => lengthOf(value)));
  const fit = `calc((100cqw / ${perRow} - ${COLUMN_AIR}px) / ${(longest * FIGURE_WIDTH).toFixed(2)})`;
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: "grid",
        containerType: "inline-size",
        gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))`,
        gap: 1,
      }}
    >
      {items.map((item, index) => (
        <Box
          key={item.key}
          sx={{
            display: "flex",
            flexDirection: "column-reverse",
            justifyContent: "flex-end",
            p: hero ? 0 : 2,
            pr: hero ? 1 : 0.5,
            minWidth: 0,
          }}
        >
          <Typography
            component="dt"
            sx={{
              fontSize: "0.8125rem",
              lineHeight: 1.3,
              color: hero ? "hero.textMuted" : "text.secondary",
              mt: 0.5,
            }}
          >
            {item.label}
          </Typography>
          <Typography
            component="dd"
            data-testid={item.testId}
            sx={{
              m: 0,
              fontSize: `min(2.75rem, ${fit})`,
              lineHeight: 1,
              fontWeight: 850,
              fontStretch: "66%",
              letterSpacing: "-0.01em",
              animation: roll(80 + index * 70),
              fontVariantNumeric: "tabular-nums",
              color: TONE[item.tone ?? "default"],
              whiteSpace: "nowrap",
            }}
          >
            {item.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
