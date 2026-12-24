import { useEffect, useRef, useState } from "react";
import { Box, Button } from "@mui/material";
import ShuffleRoundedIcon from "@mui/icons-material/ShuffleRounded";
import { useTranslation } from "react-i18next";
import { useFlight } from "../../../../shared/hooks/useFlight";
import TeamPanel from "../../../peladas/components/teams/TeamPanel";
import { DRAWS, TEAMS } from "./samples";

const SHUFFLES_ON_ARRIVAL = 1;

/** The draw to try out. Every option keeps one player per position a side. */
export default function DrawDemo() {
  const { t } = useTranslation();
  const boardRef = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState(0);
  const teams = DRAWS[turn % DRAWS.length];

  useFlight(boardRef, String(turn));

  // The first draw happens by itself, when the visitor gets here.
  useEffect(() => {
    const board = boardRef.current;
    if (!board || typeof IntersectionObserver === "undefined") return;
    let timeout: number | undefined;
    const sight = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        sight.disconnect();
        timeout = window.setTimeout(
          () => setTurn((now) => Math.max(now, SHUFFLES_ON_ARRIVAL)),
          900,
        );
      },
      { threshold: 0.6 },
    );
    sight.observe(board);
    return () => {
      sight.disconnect();
      window.clearTimeout(timeout);
    };
  }, []);

  return (
    <Box>
      <Box
        ref={boardRef}
        sx={{
          display: "grid",
          gridTemplateColumns: { md: "repeat(2, minmax(0, 1fr))" },
          gap: { xs: 1.5, md: 3 },
        }}
      >
        {teams.map(({ players, average }, index) => (
          <TeamPanel
            key={TEAMS[index].id}
            team={TEAMS[index]}
            average={average}
            players={players}
            playersPerTeam={players.length}
          />
        ))}
      </Box>
      <Box sx={{ textAlign: "center", mt: 3 }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<ShuffleRoundedIcon />}
          onClick={() => setTurn((now) => now + 1)}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          {t("welcome.draw.action")}
        </Button>
      </Box>
    </Box>
  );
}
