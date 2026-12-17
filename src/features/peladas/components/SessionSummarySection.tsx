import { useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Chip,
  Grid,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
  alpha,
  type SxProps,
  type Theme,
} from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SportsSoccerIcon from "@mui/icons-material/SportsSoccer";
import AssistantIcon from "@mui/icons-material/Assistant";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LeaderboardIcon from "@mui/icons-material/Leaderboard";
import TableChartIcon from "@mui/icons-material/TableChart";
import { useTranslation } from "react-i18next";
import type { Match } from "../../../shared/api/endpoints";
import { SecureAvatar } from "../../../shared/components/SecureAvatar";
import { getInitials } from "../../../shared/utils/initials";
import {
  formatGoalDifference,
  getMathematicalChampion,
  getStandingPoints,
  getTopPlayersByStat,
  type StandingRow,
} from "../utils/standingsUtils";
import StandingsPanel from "./StandingsPanel";
import PlayerStatsPanel, { type PlayerStatRow } from "./PlayerStatsPanel";

type SummaryTab = "standings" | "stats";

interface SessionSummarySectionProps {
  standings: StandingRow[];
  playerStats: PlayerStatRow[];
  onToggleSort: (by: "goals" | "assists") => void;
  showHighlights?: boolean;
  matches?: Match[];
}

interface PodiumCardShellProps {
  label: string;
  icon: React.ReactNode;
  headerRight?: React.ReactNode;
  paperSx: SxProps<Theme>;
  badgeSx: SxProps<Theme>;
  children: React.ReactNode;
}

function PodiumCardShell({
  label,
  icon,
  headerRight,
  paperSx,
  badgeSx,
  children,
}: PodiumCardShellProps) {
  return (
    <Paper
      variant="outlined"
      sx={[
        (theme) => ({
          p: 2,
          height: "100%",
          borderRadius: 3,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: theme.customShadows.subtle,
        }),
        ...(Array.isArray(paperSx) ? paperSx : [paperSx]),
      ]}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1.5,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Box
            sx={[
              {
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 30,
                height: 30,
                borderRadius: 1.5,
                flexShrink: 0,
              },
              ...(Array.isArray(badgeSx) ? badgeSx : [badgeSx]),
            ]}
          >
            {icon}
          </Box>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 800,
              color: "text.secondary",
              textTransform: "uppercase",
              letterSpacing: 0.9,
            }}
          >
            {label}
          </Typography>
        </Stack>
        {headerRight}
      </Stack>
      {children}
    </Paper>
  );
}

interface PodiumPlayerCardProps {
  label: string;
  count: number;
  unitLabel: string;
  players: PlayerStatRow[];
  icon: React.ReactNode;
  color: "primary" | "info";
}

function PodiumPlayerCard({
  label,
  count,
  unitLabel,
  players,
  icon,
  color,
}: PodiumPlayerCardProps) {
  const isSingle = players.length === 1;

  return (
    <PodiumCardShell
      label={label}
      icon={icon}
      paperSx={(theme) => ({
        borderColor: alpha(theme.palette[color].main, 0.35),
        bgcolor: alpha(theme.palette[color].main, 0.04),
      })}
      badgeSx={(theme) => ({
        bgcolor: alpha(theme.palette[color].main, 0.14),
        color: `${color}.main`,
      })}
      headerRight={
        <Chip
          size="small"
          label={`${count} ${unitLabel}`}
          color={color}
          variant="outlined"
          sx={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}
        />
      }
    >
      {isSingle ? (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <SecureAvatar
            userId={players[0].userId}
            filename={players[0].avatar_filename}
            sx={{
              width: 40,
              height: 40,
              fontSize: "0.9rem",
              bgcolor: `${color}.main`,
              flexShrink: 0,
            }}
            fallbackText={getInitials(players[0].name)}
          />
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 800, lineHeight: 1.25, wordBreak: "break-word" }}
          >
            {players[0].name}
          </Typography>
        </Stack>
      ) : (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
          {players.map((p) => (
            <Chip
              key={p.playerId}
              size="small"
              avatar={
                <SecureAvatar
                  userId={p.userId}
                  filename={p.avatar_filename}
                  sx={{ width: 22, height: 22, fontSize: "0.65rem" }}
                  fallbackText={getInitials(p.name)}
                />
              }
              label={p.name}
              variant="outlined"
              sx={{
                bgcolor: "background.paper",
                fontWeight: 600,
                maxWidth: "100%",
              }}
            />
          ))}
        </Box>
      )}
    </PodiumCardShell>
  );
}

export default function SessionSummarySection({
  standings,
  playerStats,
  onToggleSort,
  showHighlights = false,
  matches,
}: SessionSummarySectionProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<SummaryTab>("standings");

  const champion = useMemo(
    () => (showHighlights ? getMathematicalChampion(standings, matches) : null),
    [showHighlights, standings, matches],
  );

  const topScorers = useMemo(
    () => (showHighlights ? getTopPlayersByStat(playerStats, "goals") : []),
    [showHighlights, playerStats],
  );

  const topAssists = useMemo(
    () => (showHighlights ? getTopPlayersByStat(playerStats, "assists") : []),
    [showHighlights, playerStats],
  );

  const hasAnyHighlight =
    showHighlights &&
    Boolean(champion || topScorers.length > 0 || topAssists.length > 0);

  return (
    <Stack spacing={2.5}>
      {hasAnyHighlight && (
        <Box data-testid="session-podium-highlights">
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", mb: 1.5 }}
          >
            <TrendingUpIcon color="primary" fontSize="small" />
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              {t("peladas.dashboard.summary.highlights")}
            </Typography>
          </Stack>

          <Grid container spacing={2}>
            {champion && (
              <Grid size={{ xs: 12, md: 4 }}>
                <PodiumCardShell
                  label={t("common.champion")}
                  icon={<EmojiEventsIcon fontSize="small" />}
                  paperSx={(theme) => ({
                    borderColor: theme.palette.gold.main,
                    bgcolor: theme.palette.gold.subtleBg,
                  })}
                  badgeSx={(theme) => ({
                    bgcolor: alpha(theme.palette.gold.main, 0.2),
                    color: theme.palette.gold.subtleText,
                  })}
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: "center" }}
                  >
                    <Avatar
                      sx={{
                        width: 40,
                        height: 40,
                        bgcolor: "gold.main",
                        color: "gold.contrastText",
                        flexShrink: 0,
                      }}
                    >
                      <EmojiEventsIcon fontSize="small" />
                    </Avatar>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography
                        variant="subtitle1"
                        noWrap
                        sx={{ fontWeight: 800, lineHeight: 1.25 }}
                      >
                        {champion.name ||
                          t("peladas.matches.team_fallback", {
                            id: champion.teamId,
                          })}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          fontWeight: 600,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {getStandingPoints(champion)} {t("common.points_short")}{" "}
                        · {champion.wins}
                        {t("common.wins_short")} {champion.draws}
                        {t("common.draws_short")} {champion.losses}
                        {t("common.losses_short")} ·{" "}
                        {formatGoalDifference(champion.goalDifference)} SG
                      </Typography>
                    </Box>
                  </Stack>
                </PodiumCardShell>
              </Grid>
            )}

            {topScorers.length > 0 && (
              <Grid size={{ xs: 12, md: 4 }}>
                <PodiumPlayerCard
                  label={t(
                    "peladas.dashboard.summary.top_scorer",
                    "Artilheiro",
                  )}
                  count={topScorers[0].goals}
                  unitLabel={t("common.goals").toLowerCase()}
                  players={topScorers}
                  icon={<SportsSoccerIcon fontSize="small" />}
                  color="primary"
                />
              </Grid>
            )}

            {topAssists.length > 0 && (
              <Grid size={{ xs: 12, md: 4 }}>
                <PodiumPlayerCard
                  label={t("common.assists")}
                  count={topAssists[0].assists}
                  unitLabel={t("common.assists_short")}
                  players={topAssists}
                  icon={<AssistantIcon fontSize="small" />}
                  color="info"
                />
              </Grid>
            )}
          </Grid>
        </Box>
      )}

      <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
        <Tabs
          value={activeTab}
          onChange={(_e, next: SummaryTab) => setActiveTab(next)}
          aria-label={t(
            "peladas.matches.summary_subtabs_label",
            "Classificação e Desempenho",
          )}
          sx={{
            minHeight: 48,
            borderBottom: 1,
            borderColor: "divider",
            bgcolor: "action.hover",
            px: 1.5,
            "& .MuiTab-root": {
              minHeight: 48,
              textTransform: "none",
              fontWeight: 700,
            },
          }}
        >
          <Tab
            value="standings"
            icon={<TableChartIcon fontSize="small" />}
            iconPosition="start"
            label={`${t("peladas.panel.standings.title")} (${standings.length})`}
            data-testid="summary-tab-standings"
          />
          <Tab
            value="stats"
            icon={<LeaderboardIcon fontSize="small" />}
            iconPosition="start"
            label={`${t("peladas.panel.stats.title")} (${playerStats.length})`}
            data-testid="summary-tab-stats"
          />
        </Tabs>

        {activeTab === "standings" && (
          <StandingsPanel
            standings={standings}
            matches={matches}
            showHighlights={false}
            embedded
            championTeamId={champion?.teamId ?? null}
          />
        )}

        {activeTab === "stats" && (
          <PlayerStatsPanel
            playerStats={playerStats}
            onToggleSort={onToggleSort}
            showHighlights={false}
            embedded
          />
        )}
      </Paper>
    </Stack>
  );
}
