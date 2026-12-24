import { Box, type SxProps, type Theme } from "@mui/material";

interface BrandMarkProps {
  size?: number;
  sx?: SxProps<Theme>;
}

/** The centre spot of a pitch: halfway line, circle and the ball in gold. */
export default function BrandMark({ size = 32, sx }: BrandMarkProps) {
  return (
    <Box
      component="svg"
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      sx={[
        { width: size, height: size, display: "block", flexShrink: 0 },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <rect width="40" height="40" rx="9" fill="#146b3a" />
      <g fill="none" stroke="#ffffff" strokeWidth="2.6">
        <circle cx="20" cy="20" r="10.5" />
        <path d="M0 20h9.5M30.5 20H40" />
      </g>
      <circle cx="20" cy="20" r="4.4" fill="#f2a100" />
    </Box>
  );
}
