import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { WeeklyPresence } from "../../../../shared/api/endpoints";
import Section from "../../../../shared/components/layout/Section";
import { computeWeeklyPresenceSummary } from "../../utils/organizationStatsUtils";

const HEIGHT = 96;

/** Players confirmed in each of the last weeks, the figure on every bar. */
export default function WeeklyPresenceChart({
  weeks,
}: {
  weeks: WeeklyPresence[];
}) {
  const { t } = useTranslation();
  if (weeks.length === 0) return null;

  const locale = t("common.locale_code", "pt-BR");
  const { presenceMax, presenceWeeksAvg } = computeWeeklyPresenceSummary(weeks);
  const day = (iso: string) =>
    new Date(iso).toLocaleDateString(locale, {
      day: "2-digit",
      month: "2-digit",
    });
  const summary = t(
    "organizations.stats.presence_summary",
    "Média de {{count}} presenças por semana.",
    { count: presenceWeeksAvg },
  );

  return (
    <Section
      title={t("organizations.stats.presence_title", "Presença por semana")}
    >
      <Box
        role="img"
        aria-label={`${summary} ${weeks.map((week) => `${day(week.week_start)}: ${week.confirmed}`).join(", ")}`}
        sx={{ display: "flex", alignItems: "flex-end", gap: 0.5 }}
      >
        {weeks.map((week) => (
          <Box
            key={week.week_start}
            sx={{ flex: 1, minWidth: 0, textAlign: "center" }}
          >
            <Box
              component="span"
              sx={{
                fontSize: "0.8125rem",
                fontWeight: 600,
                fontStretch: "75%",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {week.confirmed}
            </Box>
            <Box
              sx={{
                height: Math.max(2, (week.confirmed / presenceMax) * HEIGHT),
                bgcolor: "primary.main",
                borderRadius: "3px 3px 0 0",
              }}
            />
          </Box>
        ))}
      </Box>
      <Box
        aria-hidden="true"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "1px solid",
          borderColor: "divider",
          pt: 0.75,
          fontSize: "0.8125rem",
          color: "text.secondary",
        }}
      >
        <span>{day(weeks[0].week_start)}</span>
        <span>{day(weeks[weeks.length - 1].week_start)}</span>
      </Box>
      <Typography
        variant="body2"
        data-testid="presence-summary"
        sx={{ color: "text.secondary", mt: 1.5 }}
      >
        {summary}
      </Typography>
    </Section>
  );
}
