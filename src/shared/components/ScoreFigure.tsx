import { Box, type SxProps, type Theme } from "@mui/material";
import { roll } from "../utils/motion";

interface ScoreFigureProps {
  value: number;
  sx?: SxProps<Theme>;
}

/** A scoreboard figure: tall, condensed, and it turns over when it changes. */
export default function ScoreFigure({ value, sx }: ScoreFigureProps) {
  return (
    <Box
      component="span"
      sx={[
        {
          display: "inline-block",
          minWidth: "1ch",
          overflow: "hidden",
          textAlign: "center",
          fontWeight: 900,
          fontStretch: "62%",
          lineHeight: 0.86,
          fontVariantNumeric: "tabular-nums",
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box
        component="span"
        key={value}
        sx={{ display: "inline-block", animation: roll() }}
      >
        {value}
      </Box>
    </Box>
  );
}
