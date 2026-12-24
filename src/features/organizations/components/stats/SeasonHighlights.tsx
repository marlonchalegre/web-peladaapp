import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { OrganizationPlayerStats } from "../../../../shared/api/endpoints";
import Section from "../../../../shared/components/layout/Section";
import { SecureAvatar } from "../../../../shared/components/SecureAvatar";
import { getInitials } from "../../../../shared/utils/initials";
import {
  getGkGoalsConcededPerMatch,
  getGkWinRate,
  isGoalkeeperPlayer,
  isHighlightEligible,
  pickGoalkeeperHighlights,
  rankByMetric,
  type MetricType,
} from "../../utils/organizationStatsUtils";

interface SeasonHighlightsProps {
  stats: OrganizationPlayerStats[];
  totalPeladas: number;
}

/** The best of the season, among those who showed up often enough. */
export default function SeasonHighlights({
  stats,
  totalPeladas,
}: SeasonHighlightsProps) {
  const { t, i18n } = useTranslation();
  const eligible = stats.filter((player) =>
    isHighlightEligible(player, totalPeladas),
  );
  const decimal = (value: number) =>
    value.toLocaleString(i18n?.language, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
  const top = (metric: MetricType, among = eligible) => {
    const first = rankByMetric(among, metric)[0];
    return first && first.value > 0 ? first.player : undefined;
  };
  const { gkWall, gkWinRate } = pickGoalkeeperHighlights(
    eligible,
    totalPeladas,
  );
  const scorer = top("goals");
  const assister = top("assists");
  const present = top("presence");
  const rated = top(
    "rating",
    eligible.filter((player) => !isGoalkeeperPlayer(player)),
  );

  const rows = [
    scorer && {
      key: "top-scorer",
      player: scorer,
      label: t("organizations.stats.highlight.scorer", {
        defaultValue: "Artilharia: {{count}} gols",
        count: scorer.goal,
      }),
    },
    assister && {
      key: "top-assist",
      player: assister,
      label: t("organizations.stats.highlight.assister", {
        defaultValue: "Garçom: {{count}} assistências",
        count: assister.assist,
      }),
    },
    present && {
      key: "most-games",
      player: present,
      label: t("organizations.stats.highlight.presence", {
        defaultValue: "Presença: {{count}} peladas",
        count: present.peladas_played,
      }),
    },
    rated && {
      key: "best-rating",
      player: rated,
      label: t("organizations.stats.highlight.rating", {
        defaultValue: "Maior nota média: {{value}}",
        value: decimal(rated.avg_rating),
      }),
    },
    gkWall && {
      key: "gk-wall",
      player: gkWall,
      label: t("organizations.stats.highlight.gk_wall", {
        defaultValue: "Muralha: {{value}} gols sofridos por jogo",
        value: decimal(getGkGoalsConcededPerMatch(gkWall)),
      }),
    },
    gkWinRate && {
      key: "gk-win-rate",
      player: gkWinRate,
      label: t("organizations.stats.highlight.gk_win_rate", {
        defaultValue: "No gol, venceu {{value}}% dos jogos",
        value: Math.round(getGkWinRate(gkWinRate)),
      }),
    },
  ].filter((row) => row !== undefined);

  if (rows.length === 0) return null;

  return (
    <Section
      flush
      title={t("organizations.stats.highlights_title", "Destaques")}
      description={t(
        "organizations.stats.highlights_desc",
        "Entre quem jogou pelo menos 40% das peladas",
      )}
      data-testid="season-highlights"
    >
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {rows.map(({ key, player, label }) => (
          <Box
            component="li"
            key={key}
            data-testid={`stats-highlight-${key}`}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              px: 2,
              py: 1.25,
              "& + &": { borderTop: "1px solid", borderColor: "divider" },
            }}
          >
            <SecureAvatar
              userId={player.user_id}
              filename={player.avatar_filename}
              fallbackText={getInitials(player.player_name)}
              sx={{ width: 36, height: 36, fontSize: "0.875rem" }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontWeight: 600 }}>
                {player.player_name}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {label}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Section>
  );
}
