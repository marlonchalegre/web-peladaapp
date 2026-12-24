import { Box, Button, Typography } from "@mui/material";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import { useTranslation } from "react-i18next";
import type { Match } from "../../../shared/api/endpoints";
import Section from "../../../shared/components/layout/Section";
import { getStandingPoints, type StandingRow } from "../utils/standingsUtils";

interface LiveStandingsCardProps {
  standings: StandingRow[];
  homeTeamId: string;
  awayTeamId: string;
}

export function LiveStandingsCard({
  standings,
  homeTeamId,
  awayTeamId,
}: LiveStandingsCardProps) {
  const { t } = useTranslation();
  if (standings.length === 0) return null;

  return (
    <Section
      title={t("peladas.panel.standings.title")}
      flush
      data-testid="live-standings-card"
    >
      <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {standings.map((row, index) => {
          const isPlaying =
            row.teamId === homeTeamId || row.teamId === awayTeamId;
          const difference = row.goalsFor - row.goalsAgainst;
          return (
            <Box
              component="li"
              key={row.teamId}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                px: 2,
                py: 1.25,
                borderTop: index ? "1px solid" : 0,
                borderColor: "divider",
                bgcolor: isPlaying ? "action.selected" : "transparent",
              }}
            >
              <Typography
                component="span"
                sx={{
                  width: 24,
                  fontSize: "0.875rem",
                  color: "text.secondary",
                }}
              >
                {`${index + 1}º`}
              </Typography>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  component="span"
                  noWrap
                  sx={{
                    display: "block",
                    fontWeight: isPlaying ? 700 : 500,
                    fontSize: "0.9375rem",
                    lineHeight: 1.3,
                  }}
                >
                  {row.name}
                </Typography>
                <Typography
                  component="span"
                  sx={{
                    display: "block",
                    fontSize: "0.8125rem",
                    lineHeight: 1.3,
                    color: "text.secondary",
                  }}
                >
                  {t("peladas.matches.team_record", {
                    wins: row.wins,
                    draws: row.draws,
                    losses: row.losses,
                    difference: difference > 0 ? `+${difference}` : difference,
                    defaultValue:
                      "{{wins}}V {{draws}}E {{losses}}D, saldo {{difference}}",
                  })}
                </Typography>
              </Box>
              <Typography
                component="span"
                sx={{
                  fontWeight: 800,
                  fontStretch: "75%",
                  fontSize: "1.375rem",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {getStandingPoints(row)}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Section>
  );
}

interface NextMatchCardProps {
  nextMatch: Match | null;
  teamNameById: Record<string, string>;
}

export function NextMatchCard({ nextMatch, teamNameById }: NextMatchCardProps) {
  const { t } = useTranslation();
  if (!nextMatch) return null;
  const nameOf = (teamId: string) =>
    teamNameById[teamId] || t("peladas.matches.team_fallback");

  return (
    <Section
      title={t("peladas.dashboard.summary.next_up")}
      data-testid="next-match-card"
    >
      <Typography sx={{ fontWeight: 600, overflowWrap: "anywhere" }}>
        {nameOf(nextMatch.home_team_id)}
        <Box component="span" sx={{ color: "text.secondary", mx: 1 }}>
          ×
        </Box>
        {nameOf(nextMatch.away_team_id)}
      </Typography>
    </Section>
  );
}

interface MatchSupportRowProps {
  match: Match;
  getPlayerName: (playerId: string) => string;
  onNavigateToSupportTab?: () => void;
}

export function MatchSupportRow({
  match,
  getPlayerName,
  onNavigateToSupportTab,
}: MatchSupportRowProps) {
  const { t } = useTranslation();
  const duties = [
    {
      key: "camera",
      label: t("peladas.matches.support_lineup.camera_short"),
      playerId: match.support_camera_player_id,
      Icon: VideocamOutlinedIcon,
    },
    {
      key: "stats",
      label: t("peladas.matches.support_lineup.stats_short"),
      playerId: match.support_stats_player_id,
      Icon: AssignmentOutlinedIcon,
    },
  ];

  return (
    <Section
      title={t("peladas.dashboard.live_state.support_label")}
      data-testid="active-match-support-lineup-card"
      action={
        onNavigateToSupportTab && (
          <Button
            variant="text"
            size="small"
            onClick={onNavigateToSupportTab}
            data-testid="view-full-support-schedule"
          >
            {t("peladas.matches.support_lineup.view_full_schedule")}
          </Button>
        )
      }
    >
      <Box component="dl" sx={{ m: 0, display: "grid", gap: 1 }}>
        {duties.map(({ key, label, playerId, Icon }) => (
          <Box
            key={key}
            data-testid={`support-${key}-person`}
            sx={{ display: "flex", alignItems: "center", gap: 1.25 }}
          >
            <Icon
              data-testid={`support-${key}-icon`}
              sx={{ fontSize: 20, color: "text.secondary" }}
            />
            <Typography
              component="dt"
              sx={{ fontSize: "0.875rem", color: "text.secondary", width: 64 }}
            >
              {label}
            </Typography>
            <Typography
              component="dd"
              noWrap
              sx={{
                m: 0,
                minWidth: 0,
                fontSize: "0.9375rem",
                fontWeight: playerId ? 600 : 400,
                color: playerId ? "text.primary" : "text.secondary",
              }}
            >
              {playerId
                ? getPlayerName(playerId)
                : t("peladas.matches.support_lineup.unassigned")}
            </Typography>
          </Box>
        ))}
      </Box>
    </Section>
  );
}
