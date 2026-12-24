import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import Section from "../../../../shared/components/layout/Section";
import type { PlayerResult } from "../../../../shared/api/types";

interface ResultsLeadersProps {
  title: string;
  players: PlayerResult[];
  stat: "goals" | "assists";
}

/** Top three of the pelada in goals or assists. */
export default function ResultsLeaders({
  title,
  players,
  stat,
}: ResultsLeadersProps) {
  const { t } = useTranslation();

  return (
    <Section title={title}>
      {players.length === 0 ? (
        <Typography sx={{ color: "text.secondary" }}>
          {t("peladas.voting.results.no_awards")}
        </Typography>
      ) : (
        <Box
          component="ol"
          sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1.25 }}
        >
          {players.slice(0, 3).map((player, index) => (
            <Box
              component="li"
              key={player.player_id}
              sx={{ display: "flex", gap: 1.5, alignItems: "baseline" }}
            >
              <Typography
                sx={{
                  width: 24,
                  fontWeight: 800,
                  fontStretch: "75%",
                  color: "text.secondary",
                }}
              >
                {index + 1}º
              </Typography>
              <Typography sx={{ flex: 1, minWidth: 0, fontWeight: 600 }}>
                {player.name}
              </Typography>
              <Typography
                sx={{
                  fontSize: "1.25rem",
                  fontWeight: 800,
                  fontStretch: "75%",
                }}
              >
                {player[stat]}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </Section>
  );
}
