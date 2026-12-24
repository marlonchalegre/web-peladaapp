import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { OrganizationPlayerStats } from "../../../../shared/api/endpoints";
import EmptyState from "../../../../shared/components/layout/EmptyState";
import ChoiceBar from "../../../../shared/components/layout/ChoiceBar";
import Section from "../../../../shared/components/layout/Section";
import { SecureAvatar } from "../../../../shared/components/SecureAvatar";
import { grow } from "../../../../shared/utils/motion";
import { getInitials } from "../../../../shared/utils/initials";
import {
  rankByMetric,
  type MetricType,
  type RankedPlayer,
} from "../../utils/organizationStatsUtils";

const VISIBLE = 10;

interface StatsRankingProps {
  stats: OrganizationPlayerStats[];
  userId?: string;
}

export default function StatsRanking({ stats, userId }: StatsRankingProps) {
  const { t, i18n } = useTranslation();
  const [metric, setMetric] = useState<MetricType>("goals");
  const [showAll, setShowAll] = useState(false);

  const metrics: { key: MetricType; label: string }[] = [
    { key: "goals", label: t("organizations.stats.metric.goals", "Gols") },
    {
      key: "assists",
      label: t("organizations.stats.metric.assists", "Assistências"),
    },
    {
      key: "presence",
      label: t("organizations.stats.metric.presence", "Presença"),
    },
    { key: "titles", label: t("organizations.stats.metric.titles", "Títulos") },
    { key: "rating", label: t("organizations.stats.metric.rating", "Nota") },
  ];

  const decimal = (value: number) =>
    value.toLocaleString(i18n?.language, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });

  const ranking = rankByMetric(stats, metric);
  const best = Math.max(0, ...ranking.map(({ value }) => value));
  const isMine = (row: RankedPlayer) =>
    Boolean(userId) && String(row.player.user_id) === String(userId);
  const shown = showAll ? ranking : ranking.slice(0, VISIBLE);
  // Below the fold of the list, the reader still finds their own line.
  const mine = shown.some(isMine) ? undefined : ranking.find(isMine);

  const renderRow = (row: RankedPlayer) => {
    const own = isMine(row);
    const facts = [
      ...(own ? [t("organizations.stats.you", "Você")] : []),
      t("organizations.stats.played", "{{count}} peladas", {
        count: row.player.peladas_played || 0,
      }),
    ];
    if (metric !== "rating" && row.player.avg_rating > 0)
      facts.push(
        t("organizations.stats.rated", "nota {{value}}", {
          value: decimal(row.player.avg_rating),
        }),
      );
    return (
      <Box
        component="li"
        key={row.player.player_id}
        data-testid="stats-player-row"
        aria-current={own ? "true" : undefined}
        sx={{
          display: "flex",
          position: "relative",
          alignItems: "center",
          gap: 1.5,
          minHeight: 68,
          px: 2,
          py: 1,
          bgcolor: own ? "action.selected" : "transparent",
          "& + &": { borderTop: "1px solid", borderColor: "divider" },
        }}
      >
        {best > 0 && (
          <Box
            aria-hidden="true"
            key={metric}
            sx={{
              position: "absolute",
              left: 0,
              bottom: 0,
              height: 3,
              width: `${(row.value / best) * 100}%`,
              borderRadius: "0 3px 3px 0",
              bgcolor: row.rank === 1 ? "gold.main" : "primary.main",
              opacity: row.rank === 1 ? 1 : 0.35,
              transformOrigin: "0 50%",
              animation: grow(Math.min(row.rank, 12) * 40),
            }}
          />
        )}
        <Typography
          component="span"
          sx={{
            width: 30,
            flexShrink: 0,
            fontWeight: 700,
            fontStretch: "75%",
            fontVariantNumeric: "tabular-nums",
            color: "text.secondary",
          }}
        >
          {row.rank}º
        </Typography>
        <SecureAvatar
          userId={row.player.user_id}
          filename={row.player.avatar_filename}
          fallbackText={getInitials(row.player.player_name)}
          sx={{ width: 36, height: 36, fontSize: "0.875rem" }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: own ? 700 : 600 }}>
            {row.player.player_name}
          </Typography>
          <Typography noWrap variant="body2" sx={{ color: "text.secondary" }}>
            {facts.join(", ")}
          </Typography>
        </Box>
        <Typography
          component="span"
          sx={{
            fontSize: "1.875rem",
            lineHeight: 1,
            fontWeight: 850,
            fontStretch: "66%",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {metric === "rating"
            ? row.value > 0
              ? decimal(row.value)
              : t("organizations.stats.unrated", "sem nota")
            : row.value}
        </Typography>
      </Box>
    );
  };

  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="h3" component="h2" sx={{ mb: 1 }}>
        {t("organizations.stats.ranking_title", "Ranking do grupo")}
      </Typography>
      <ChoiceBar
        label={t("organizations.stats.ranking_by", "Ordenar ranking por")}
        options={metrics}
        value={metric}
        onChange={setMetric}
      />
      <Section flush sx={{ mt: 1.5 }}>
        {ranking.length === 0 ? (
          <EmptyState
            title={t(
              "organizations.stats.none_title",
              "Sem jogos nesta temporada",
            )}
            description={t(
              "organizations.stats.none_desc",
              "Gols, assistências e notas entram aqui quando uma pelada é encerrada.",
            )}
          />
        ) : (
          <Box
            component="ol"
            data-testid="stats-ranking"
            sx={{ listStyle: "none", m: 0, p: 0 }}
          >
            {shown.map(renderRow)}
            {mine && renderRow(mine)}
          </Box>
        )}
        {ranking.length > VISIBLE && (
          <Box
            sx={{
              p: 1,
              textAlign: "center",
              borderTop: "1px solid",
              borderColor: "divider",
            }}
          >
            <Button
              fullWidth
              onClick={() => setShowAll((all) => !all)}
              data-testid="stats-toggle-all"
            >
              {showAll
                ? t("organizations.stats.show_less", "Ver só os primeiros")
                : t(
                    "organizations.stats.show_all",
                    "Ver todos os {{count}} jogadores",
                    { count: ranking.length },
                  )}
            </Button>
          </Box>
        )}
      </Section>
    </Box>
  );
}
