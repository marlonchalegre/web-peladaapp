import { Box } from "@mui/material";

interface ScoreLineProps {
  home?: string;
  away?: string;
  homeScore?: number | null;
  awayScore?: number | null;
}

/** Both names and the score in one line, the score set apart from "Time 2". */
export default function ScoreLine({
  home,
  away,
  homeScore,
  awayScore,
}: ScoreLineProps) {
  return (
    <>
      {home}
      <Box
        component="span"
        sx={{
          display: "inline-block",
          mx: 1,
          px: 1,
          borderRadius: "6px",
          bgcolor: "pitch.main",
          color: "hero.text",
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
          outline: "1px solid",
          outlineColor: (theme) => theme.palette.hero.line,
        }}
      >
        {`${homeScore ?? 0} × ${awayScore ?? 0}`}
      </Box>
      {away}
    </>
  );
}
