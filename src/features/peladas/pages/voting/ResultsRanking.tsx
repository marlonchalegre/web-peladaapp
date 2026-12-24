import { Box, Typography } from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import { useTranslation } from "react-i18next";
import Section from "../../../../shared/components/layout/Section";
import type { PlayerResult } from "../../../../shared/api/types";
import type { RatedPlayer } from "./ResultsHero";

interface ResultsRankingProps {
  rated: RatedPlayer[];
  unrated: PlayerResult[];
}

/** Everyone who played, best rated first. */
export default function ResultsRanking({
  rated,
  unrated,
}: ResultsRankingProps) {
  const { t, i18n } = useTranslation();

  const describe = (player: PlayerResult) =>
    [
      t(`common.positions.${player.position?.toLowerCase() ?? "unknown"}`),
      player.goals > 0 &&
        t("user.profile.format.goals", { count: player.goals }).toLowerCase(),
      player.assists > 0 &&
        t("user.profile.format.assists", {
          count: player.assists,
        }).toLowerCase(),
    ]
      .filter(Boolean)
      .join(", ");

  const rowSx = {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
    px: 2,
    py: 1.25,
    borderTop: "1px solid",
    borderColor: "divider",
    "&:first-of-type": { borderTop: 0 },
  } as const;

  return (
    <>
      {rated.length > 0 && (
        <Section flush title={t("peladas.voting.results.full_ranking")}>
          <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
            {rated.map((player, index) => (
              <Box component="li" key={player.player_id} sx={rowSx}>
                <Typography
                  sx={{
                    width: 28,
                    fontWeight: 800,
                    fontStretch: "75%",
                    color: "text.secondary",
                  }}
                >
                  {index + 1}º
                </Typography>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }}>
                    {player.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {describe(player)}
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontSize: "1.25rem",
                    fontWeight: 800,
                    fontStretch: "75%",
                  }}
                >
                  {player.average_stars.toLocaleString(i18n?.language, {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}
                </Typography>
                <StarRoundedIcon
                  sx={{ fontSize: 20, ml: -1, color: "warning.main" }}
                />
              </Box>
            ))}
          </Box>
        </Section>
      )}
      {unrated.length > 0 && (
        <Section
          flush
          title={t("peladas.voting.results.unrated_title", {
            count: unrated.length,
          })}
          description={t("peladas.voting.results.unrated_description")}
        >
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
            {unrated.map((player) => (
              <Box
                component="li"
                key={player.player_id}
                sx={{ ...rowSx, justifyContent: "space-between" }}
              >
                <Typography sx={{ minWidth: 0 }}>{player.name}</Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary", textAlign: "right" }}
                >
                  {describe(player)}
                </Typography>
              </Box>
            ))}
          </Box>
        </Section>
      )}
    </>
  );
}
