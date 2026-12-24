import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import PitchPanel from "../../../../shared/components/layout/PitchPanel";
import { heroGhost } from "../../../../shared/components/layout/heroButtons";
import ScoreFigure from "../../../../shared/components/ScoreFigure";
import GoalCelebration from "../../../peladas/components/live/GoalCelebration";
import { TEAMS } from "./samples";

const SIDES = ["home", "away"] as const;
const START = { home: 0, away: 0 };

/** The scoreboard to try out: a goal here celebrates like in the app. */
export default function LiveScoreDemo() {
  const { t } = useTranslation();
  const [score, setScore] = useState(START);

  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "28px",
      }}
    >
      <PitchPanel sx={{ p: { xs: 2.5, md: 5 } }}>
        <Box
          aria-live="polite"
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            textAlign: "center",
          }}
        >
          {SIDES.map((side, index) => (
            <Box key={side} sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: "1.125rem", md: "1.5rem" },
                }}
              >
                {TEAMS[index].name}
              </Typography>
              <ScoreFigure
                value={score[side]}
                sx={{
                  fontSize: { xs: "11rem", md: "19rem" },
                  color: `${side}.light`,
                }}
              />
            </Box>
          ))}
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 1.5,
            mt: { xs: 2, md: 3 },
          }}
        >
          {SIDES.map((side, index) => (
            <Button
              key={side}
              variant="contained"
              size="large"
              onClick={() =>
                setScore((now) => ({ ...now, [side]: now[side] + 1 }))
              }
              sx={{
                minHeight: 64,
                px: 1,
                fontSize: { xs: "1rem", md: "1.25rem" },
                fontWeight: 800,
                bgcolor: `scene.${side}`,
                color: "pitch.dark",
                "&:hover": { bgcolor: "hero.text" },
              }}
            >
              {t("peladas.matches.goal")} · {TEAMS[index].name}
            </Button>
          ))}
        </Box>
        <Box sx={{ textAlign: "center", mt: 1.5 }}>
          <Button
            onClick={() => setScore(START)}
            disabled={score.home + score.away === 0}
            sx={heroGhost}
          >
            {t("welcome.live.reset")}
          </Button>
        </Box>
      </PitchPanel>
      <GoalCelebration
        matchId="demo"
        homeScore={score.home}
        awayScore={score.away}
        homeName={TEAMS[0].name}
        awayName={TEAMS[1].name}
        contained
      />
    </Box>
  );
}
