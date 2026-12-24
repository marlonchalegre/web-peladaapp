import type { ReactNode } from "react";
import { Box, type SxProps, type Theme } from "@mui/material";

interface PitchPanelProps {
  children: ReactNode;
  sx?: SxProps<Theme>;
  "data-testid"?: string;
}

/**
 * The signature surface: a piece of pitch with its chalk lines. Reserved for
 * the single most important thing on a screen (next game, live score, result).
 */
export default function PitchPanel({
  children,
  sx,
  "data-testid": testId,
}: PitchPanelProps) {
  return (
    <Box
      data-testid={testId}
      data-surface="pitch"
      sx={[
        {
          position: "relative",
          overflow: "hidden",
          borderRadius: "12px",
          bgcolor: "hero.bg",
          color: "hero.text",
          p: { xs: 2, sm: 3 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box
        component="svg"
        viewBox="0 0 400 240"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          color: "hero.line",
          pointerEvents: "none",
        }}
      >
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="372" cy="120" r="70" />
          <path d="M372 -10V250" />
        </g>
        <circle cx="372" cy="120" r="3.5" fill="currentColor" />
      </Box>
      <Box sx={{ position: "relative" }}>{children}</Box>
    </Box>
  );
}
