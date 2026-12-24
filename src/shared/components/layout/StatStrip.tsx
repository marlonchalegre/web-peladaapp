import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";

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

interface StatStripProps {
  items: StatItem[];
  /** `hero` for use on a PitchPanel. */
  surface?: "paper" | "hero";
  columns?: number;
}

/** A row of figures set like shirt numbers, one hairline between them. */
export default function StatStrip({
  items,
  surface = "paper",
  columns,
}: StatStripProps) {
  const hero = surface === "hero";
  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: "grid",
        gridTemplateColumns: `repeat(${columns ?? items.length}, minmax(0, 1fr))`,
        gap: "1px",
        bgcolor: hero ? "transparent" : "divider",
      }}
    >
      {items.map((item) => (
        <Box
          key={item.key}
          sx={{
            display: "flex",
            flexDirection: "column-reverse",
            justifyContent: "flex-end",
            bgcolor: hero ? "transparent" : "background.paper",
            p: hero ? 0 : 1.5,
            pr: 1,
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
              fontSize: "1.75rem",
              lineHeight: 1,
              fontWeight: 800,
              fontStretch: "75%",
              fontVariantNumeric: "tabular-nums",
              color: TONE[item.tone ?? "default"],
              overflow: "hidden",
              textOverflow: "ellipsis",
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
