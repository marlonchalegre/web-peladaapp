import { Box, Button, Container, MenuItem, Select } from "@mui/material";
import { useTranslation } from "react-i18next";
import type {
  OrganizationPlayerStats,
  WeeklyPresence,
} from "../../../../shared/api/endpoints";
import PageHeader from "../../../../shared/components/layout/PageHeader";
import Section from "../../../../shared/components/layout/Section";
import StatStrip from "../../../../shared/components/layout/StatStrip";
import SeasonHighlights from "./SeasonHighlights";
import SeasonPanel from "./SeasonPanel";
import StatsRanking from "./StatsRanking";
import WeeklyPresenceChart from "./WeeklyPresenceChart";

export interface StatisticsViewProps {
  stats: OrganizationPlayerStats[];
  weeklyPresence: WeeklyPresence[];
  year: number;
  years: number[];
  onYearChange: (year: number) => void;
  userId?: string;
  isAdmin: boolean;
  onOpenImport: () => void;
  onOpenExport: () => void;
}

export default function StatisticsView({
  stats,
  weeklyPresence,
  year,
  years,
  onYearChange,
  userId,
  isAdmin,
  onOpenImport,
  onOpenExport,
}: StatisticsViewProps) {
  const { t, i18n } = useTranslation();
  const mine = stats.find(
    (row) => Boolean(userId) && String(row.user_id) === String(userId),
  );
  const totalPeladas = stats.reduce(
    (max, row) => Math.max(max, row.total_peladas ?? row.peladas_played ?? 0),
    0,
  );
  const totalGoals = stats.reduce((sum, row) => sum + (row.goal || 0), 0);
  const perPelada = totalPeladas > 0 ? totalGoals / totalPeladas : 0;

  return (
    <Container sx={{ pb: { xs: 4, md: 8 } }}>
      <PageHeader
        underNav
        title={t(
          "organizations.stats.season_title",
          "Estatísticas da temporada",
        )}
        actions={
          <Select
            size="small"
            value={year}
            onChange={(event) => onYearChange(Number(event.target.value))}
            inputProps={{
              "aria-label": t("organizations.stats.season", "Temporada"),
            }}
            data-testid="stats-year-select"
          >
            {years.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </Select>
        }
      />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, 1fr) 340px",
          },
          gap: { xs: 3, md: 4 },
          alignItems: "start",
        }}
      >
        <Box sx={{ display: "grid", gap: 3, minWidth: 0 }}>
          {mine && <SeasonPanel stats={stats} mine={mine} />}
          <StatsRanking stats={stats} userId={userId} />
        </Box>
        <Box sx={{ display: "grid", gap: 3, minWidth: 0 }}>
          <Section
            flush
            title={t("organizations.stats.totals_title", "Total do grupo")}
          >
            <StatStrip
              items={[
                {
                  key: "peladas",
                  label: t("organizations.stats.peladas", "Peladas"),
                  value: totalPeladas,
                  testId: "stats-total-peladas",
                },
                {
                  key: "goals",
                  label: t("organizations.stats.metric.goals", "Gols"),
                  value: totalGoals,
                  testId: "stats-total-goals",
                },
                {
                  key: "average",
                  label: t(
                    "organizations.stats.goals_per_pelada",
                    "Gols por pelada",
                  ),
                  value: perPelada.toLocaleString(i18n?.language, {
                    maximumFractionDigits: 1,
                  }),
                },
              ]}
            />
          </Section>
          <WeeklyPresenceChart weeks={weeklyPresence} />
          <SeasonHighlights stats={stats} totalPeladas={totalPeladas} />
          {isAdmin && (
            <Section
              title={t("organizations.stats.data_title", "Importar e exportar")}
            >
              <Box sx={{ display: "flex", gap: 1, "& > *": { flex: 1 } }}>
                <Button
                  variant="outlined"
                  onClick={onOpenImport}
                  data-testid="import-stats-button"
                >
                  {t("organizations.stats.import_button", "Importar CSV")}
                </Button>
                <Button
                  variant="outlined"
                  onClick={onOpenExport}
                  data-testid="export-stats-button"
                >
                  {t("organizations.stats.export_button", "Copiar texto")}
                </Button>
              </Box>
            </Section>
          )}
        </Box>
      </Box>
    </Container>
  );
}
