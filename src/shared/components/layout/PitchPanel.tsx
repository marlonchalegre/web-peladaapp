import type { ReactNode } from "react";
import { Box, type SxProps, type Theme } from "@mui/material";

interface PitchPanelProps {
  children: ReactNode;
  sx?: SxProps<Theme>;
  "data-testid"?: string;
}

/**
 * The signature surface: a pitch lying in perspective under a floodlight.
 * Reserved for the single most important thing on a screen (next game, live
 * score, result).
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
          isolation: "isolate",
          borderRadius: "28px",
          bgcolor: "hero.bg",
          color: "hero.text",
          p: { xs: 2.5, sm: 4 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <PitchGround />
      <Box sx={{ position: "relative", zIndex: 1 }}>{children}</Box>
    </Box>
  );
}

/** Grass, chalk and light behind the content of a pitch surface. */
export function PitchGround() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        borderRadius: "inherit",
        pointerEvents: "none",
        perspective: "620px",
        perspectiveOrigin: "50% 0%",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          left: "-30%",
          right: "-30%",
          top: "-12%",
          height: "150%",
          transformOrigin: "50% 100%",
          transform: "rotateX(52deg)",
          backgroundImage: "var(--pitch-stripes)",
          maskImage: "linear-gradient(transparent 4%, #000 60%)",
        }}
      >
        <Box
          component="svg"
          viewBox="0 0 800 420"
          preserveAspectRatio="none"
          sx={{ width: "100%", height: "100%", color: "hero.line" }}
        >
          <g fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M8 8H792V412H8ZM400 8V412M8 100H120V320H8M792 100H680V320H792" />
            <ellipse cx="400" cy="210" rx="92" ry="92" />
          </g>
          <circle cx="400" cy="210" r="6" fill="currentColor" />
        </Box>
      </Box>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: "var(--pitch-glow)",
        }}
      />
    </Box>
  );
}
