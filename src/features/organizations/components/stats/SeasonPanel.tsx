import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { OrganizationPlayerStats } from "../../../../shared/api/endpoints";
import PitchPanel from "../../../../shared/components/layout/PitchPanel";
import StatStrip from "../../../../shared/components/layout/StatStrip";
import { gapToNext, rankByMetric } from "../../utils/organizationStatsUtils";

interface SeasonPanelProps {
  stats: OrganizationPlayerStats[];
  mine: OrganizationPlayerStats;
}

/** The reader's own season: where they stand and what it takes to climb. */
export default function SeasonPanel({ stats, mine }: SeasonPanelProps) {
  const { t, i18n } = useTranslation();
  const ranking = rankByMetric(stats, "goals");
  const rank = ranking.find(
    (row) => row.player.player_id === mine.player_id,
  )?.rank;
  const next = gapToNext(ranking, mine.player_id);

  return (
    <PitchPanel data-testid="my-season">
      <Typography component="h2" sx={{ fontWeight: 700 }}>
        {t("organizations.stats.my_season", "Sua temporada")}
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-end",
          gap: 1.75,
          mt: 2.5,
          mb: 3,
        }}
      >
        <Typography
          component="span"
          data-testid="my-season-rank"
          sx={{
            fontSize: { xs: "5rem", md: "6rem" },
            lineHeight: 0.76,
            fontWeight: 800,
            fontStretch: "68%",
            letterSpacing: "-0.02em",
          }}
        >
          {rank}º
        </Typography>
        <Box>
          <Typography sx={{ fontSize: "1.125rem", fontWeight: 700 }}>
            {t("organizations.stats.my_rank", {
              defaultValue: "em gols, entre {{count}} jogadores",
              count: stats.length,
            })}
          </Typography>
          <Typography variant="body2" sx={{ color: "hero.textMuted" }}>
            {next
              ? t("organizations.stats.my_gap", {
                  defaultValue: "Faltam {{count}} gols para o {{rank}}º lugar",
                  count: next.gap,
                  rank: next.rank,
                })
              : t(
                  "organizations.stats.my_lead",
                  "Ninguém fez mais gols que você",
                )}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ maxWidth: 460 }}>
        <StatStrip
          surface="hero"
          items={[
            {
              key: "goals",
              label: t("organizations.stats.metric.goals", "Gols"),
              value: mine.goal,
            },
            {
              key: "assists",
              label: t("organizations.stats.assists_short", "Assist."),
              value: mine.assist,
            },
            {
              key: "played",
              label: t("organizations.stats.peladas", "Peladas"),
              value: mine.peladas_played,
            },
            {
              key: "rating",
              label: t("organizations.stats.metric.rating", "Nota"),
              value:
                mine.avg_rating > 0
                  ? mine.avg_rating.toLocaleString(i18n?.language, {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })
                  : "-",
            },
          ]}
        />
      </Box>
    </PitchPanel>
  );
}
