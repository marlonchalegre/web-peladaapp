import { useEffect, useRef, useState } from "react";
import { Box, Portal, keyframes } from "@mui/material";
import { useTranslation } from "react-i18next";
import Confetti from "../../../../shared/components/Confetti";
import { prefersReducedMotion } from "../../../../shared/utils/motion";

type Side = "home" | "away";

interface GoalCelebrationProps {
  /** A different match on the board is not a goal. */
  matchId: string;
  homeScore: number;
  awayScore: number;
  homeName: string;
  awayName: string;
  /** Stays inside its (positioned) parent instead of taking the screen. */
  contained?: boolean;
}

interface Goal {
  id: number;
  side: Side;
}

const DURATION = 1900;

const sweep = keyframes({
  "0%": { clipPath: "polygon(0 100%, 0 100%, 0 100%, 0 100%)" },
  "24%, 74%": { clipPath: "polygon(0 100%, 0 -60%, 160% 0, 160% 100%)" },
  "100%": { clipPath: "polygon(160% 100%, 160% -60%, 160% 0, 160% 100%)" },
});
// Archivo has a width axis: the word stretches like a crowd holding the vowel.
const shout = keyframes({
  "0%": { opacity: 0, fontStretch: "62%", transform: "scale(0.5)" },
  "26%": { opacity: 1, fontStretch: "125%", transform: "scale(1.06)" },
  "72%": { opacity: 1, fontStretch: "125%", transform: "scale(1)" },
  "100%": { opacity: 0, fontStretch: "125%", transform: "translateX(40%)" },
});
const follow = keyframes({
  "0%, 18%": { opacity: 0, transform: "translateY(24px)" },
  "34%, 72%": { opacity: 1, transform: "none" },
  "100%": { opacity: 0, transform: "translateX(30%)" },
});

/**
 * Takes the screen in the team's colour whenever its score goes up. It never
 * catches a tap, and its words live in CSS so no reader or search meets them:
 * the scoreboard is what states the score.
 */
export default function GoalCelebration({
  matchId,
  homeScore,
  awayScore,
  homeName,
  awayName,
  contained = false,
}: GoalCelebrationProps) {
  const { t } = useTranslation();
  const [goal, setGoal] = useState<Goal | null>(null);
  const seen = useRef({ matchId, homeScore, awayScore });

  useEffect(() => {
    const before = seen.current;
    seen.current = { matchId, homeScore, awayScore };
    if (before.matchId !== matchId || prefersReducedMotion()) return;
    const side: Side | null =
      homeScore > before.homeScore
        ? "home"
        : awayScore > before.awayScore
          ? "away"
          : null;
    if (side) setGoal((last) => ({ id: (last?.id ?? 0) + 1, side }));
  }, [matchId, homeScore, awayScore]);

  useEffect(() => {
    if (!goal) return;
    const timeout = window.setTimeout(() => setGoal(null), DURATION);
    return () => window.clearTimeout(timeout);
  }, [goal]);

  if (!goal) return null;

  const scene = (
    <Box
      key={goal.id}
      aria-hidden="true"
      data-testid="goal-celebration"
      data-side={goal.side}
      sx={{
        position: contained ? "absolute" : "fixed",
        inset: 0,
        zIndex: contained ? 3 : 1400,
        overflow: "hidden",
        pointerEvents: "none",
        containerType: "inline-size",
        color: "hero.text",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          bgcolor: `scene.${goal.side}`,
          animation: `${sweep} ${DURATION}ms cubic-bezier(0.7, 0, 0.2, 1) both`,
        }}
      />
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 900,
          lineHeight: 0.9,
          textAlign: "center",
        }}
      >
        <Box
          data-word={t("common.goal", "Gol")}
          sx={{
            fontSize: "min(38cqw, 21rem)",
            letterSpacing: "-0.05em",
            textTransform: "uppercase",
            animation: `${shout} ${DURATION}ms cubic-bezier(0.3, 1.2, 0.4, 1) both`,
            "&::before": { content: "attr(data-word)" },
          }}
        />
        <Box
          data-word={goal.side === "home" ? homeName : awayName}
          sx={{
            mt: 2,
            px: 3,
            maxWidth: "100%",
            fontSize: "clamp(1.25rem, 6cqw, 2.5rem)",
            fontStretch: "112%",
            fontWeight: 800,
            animation: `${follow} ${DURATION}ms cubic-bezier(0.16, 1, 0.3, 1) both`,
            "&::before": { content: "attr(data-word)" },
          }}
        />
      </Box>
      <Confetti />
    </Box>
  );

  return contained ? scene : <Portal>{scene}</Portal>;
}
