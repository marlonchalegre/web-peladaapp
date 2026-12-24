import { Box } from "@mui/material";

/** Halfway line and centre circle, as the ground of a full-width band. */
export default function PitchLines() {
  return (
    <Box
      component="svg"
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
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
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="600" cy="350" r="210" />
        <path d="M600 0V700M0 130h150v440H0M1200 130h-150v440h150" />
      </g>
      <circle cx="600" cy="350" r="6" fill="currentColor" />
    </Box>
  );
}
