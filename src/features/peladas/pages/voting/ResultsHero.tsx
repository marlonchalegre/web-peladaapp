import { Box, Typography } from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import { useTranslation } from "react-i18next";
import PitchPanel from "../../../../shared/components/layout/PitchPanel";
import { SecureAvatar } from "../../../../shared/components/SecureAvatar";
import type { PlayerResult } from "../../../../shared/api/types";
import { getInitials } from "../../../../shared/utils/initials";

export type RatedPlayer = PlayerResult & { average_stars: number };

interface ResultsHeroProps {
  players: RatedPlayer[];
}

/** The player of the match, big, with second and third right below. */
export default function ResultsHero({ players }: ResultsHeroProps) {
  const { t, i18n } = useTranslation();
  const [winner, ...others] = players.slice(0, 3);
  const format = (stars: number) =>
    stars.toLocaleString(i18n?.language, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });

  if (!winner) {
    return (
      <PitchPanel>
        <Typography sx={{ fontWeight: 700 }}>
          {t("peladas.voting.results.awaiting_min_evaluations")}
        </Typography>
      </PitchPanel>
    );
  }

  return (
    <PitchPanel data-testid="results-hero">
      <Typography variant="body2" sx={{ color: "hero.textMuted" }}>
        {t("peladas.voting.results.mvp_title")}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 1.5 }}>
        <SecureAvatar
          userId={winner.user_id || "0"}
          filename={winner.avatar_filename}
          fallbackText={getInitials(winner.name)}
          sx={{ width: 72, height: 72, fontSize: "1.5rem" }}
        />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: "1.375rem", md: "1.75rem" },
              fontWeight: 800,
              fontStretch: "112%",
              lineHeight: 1.15,
            }}
          >
            {winner.name}
          </Typography>
          <Box
            sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}
          >
            <Typography
              sx={{
                fontSize: "2rem",
                fontWeight: 800,
                fontStretch: "75%",
                lineHeight: 1,
              }}
            >
              {format(winner.average_stars)}
            </Typography>
            <StarRoundedIcon sx={{ color: "warning.main" }} />
          </Box>
        </Box>
      </Box>
      {others.length > 0 && (
        <Box
          component="ol"
          start={2}
          sx={{
            listStyle: "none",
            m: 0,
            mt: 2.5,
            p: 0,
            display: "grid",
            gridTemplateColumns: { sm: "repeat(2, minmax(0, 1fr))" },
            columnGap: 4,
            maxWidth: 560,
          }}
        >
          {others.map((player, index) => (
            <Box
              component="li"
              key={player.player_id}
              sx={{
                display: "flex",
                gap: 1.5,
                py: 1,
                borderTop: "1px solid",
                borderColor: "hero.line",
              }}
            >
              <Typography sx={{ color: "hero.textMuted" }}>
                {index + 2}º
              </Typography>
              <Typography noWrap sx={{ flex: 1, fontWeight: 600 }}>
                {player.name}
              </Typography>
              <Typography sx={{ fontWeight: 700 }}>
                {format(player.average_stars)}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
    </PitchPanel>
  );
}
