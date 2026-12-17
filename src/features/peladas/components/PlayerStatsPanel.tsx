import {
  Paper,
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Tooltip,
  Box,
  Stack,
  Divider,
} from "@mui/material";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import SportsSoccerIcon from "@mui/icons-material/SportsSoccer";
import AssistantIcon from "@mui/icons-material/Assistant";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";
import { SecureAvatar } from "../../../shared/components/SecureAvatar";
import { getInitials } from "../../../shared/utils/initials";
import { getTopPlayersByStat } from "../utils/standingsUtils";

const NUMERIC_CELL_SX = {
  px: { xs: 0.5, sm: 1.5 },
  fontVariantNumeric: "tabular-nums",
} as const;

const SORTABLE_HEADER_SX = {
  width: { xs: 44, sm: 68 },
  px: { xs: 0.5, sm: 1.5 },
} as const;

const COMPACT_HEADER_SX = {
  width: { xs: 40, sm: 56 },
  px: { xs: 0.5, sm: 1.5 },
} as const;

function SortableStatHeader({
  label,
  tooltip,
  onSort,
}: {
  label: string;
  tooltip: string;
  onSort: () => void;
}) {
  return (
    <TableCell align="center" sx={SORTABLE_HEADER_SX}>
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "center" }}
      >
        {label}
        <Tooltip title={tooltip}>
          <IconButton
            size="small"
            onClick={onSort}
            sx={{ ml: 0.5, p: 0, color: "inherit" }}
          >
            <SwapVertIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    </TableCell>
  );
}

export type PlayerStatRow = {
  playerId: string;
  userId?: string;
  name: string;
  avatar_filename?: string | null;
  goals: number;
  assists: number;
  ownGoals: number;
  goalsConceded?: number;
  matchesPlayed?: number;
};

type Props = {
  playerStats: PlayerStatRow[];
  onToggleSort: (by: "goals" | "assists") => void;
  showHighlights?: boolean;
  embedded?: boolean;
};

const HighlightCard = ({
  title,
  players,
  count,
  icon,
  color,
}: {
  title: string;
  players: PlayerStatRow[];
  count: number;
  icon: React.ReactNode;
  color: "primary" | "info" | "secondary" | "warning" | "error" | "success";
}) => (
  <Box sx={{ flex: 1, minWidth: { xs: "100%", sm: "140px" } }}>
    <Stack
      direction="row"
      spacing={1}
      sx={{
        alignItems: "center",
        mb: 1.5,
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 32,
          height: 32,
          borderRadius: 1,
          bgcolor: `${color}.light`,
          color: `${color}.main`,
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Typography
        variant="subtitle2"
        noWrap
        sx={{
          fontWeight: "bold",
          color: "text.secondary",
          textTransform: "uppercase",
          letterSpacing: 1,
          minWidth: 0,
        }}
      >
        {title}
      </Typography>
    </Stack>

    <Stack spacing={1}>
      {players.map((p) => (
        <Paper
          key={p.playerId}
          elevation={0}
          sx={{
            p: 1.25,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "background.default",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            minWidth: 0,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: "center",
              minWidth: 0,
              flex: 1,
              mr: 1,
            }}
          >
            <SecureAvatar
              userId={p.userId}
              filename={p.avatar_filename}
              sx={{
                width: 32,
                height: 32,
                fontSize: "0.875rem",
                bgcolor: `${color}.main`,
                flexShrink: 0,
              }}
              fallbackText={getInitials(p.name)}
            />
            <Typography
              variant="body2"
              noWrap
              sx={{
                fontWeight: "bold",
                minWidth: 0,
              }}
            >
              {p.name}
            </Typography>
          </Stack>
          <Typography
            variant="h6"
            color={`${color}.main`}
            sx={{
              fontWeight: "black",
              flexShrink: 0,
              lineHeight: 1,
            }}
          >
            {count}
          </Typography>
        </Paper>
      ))}
    </Stack>
  </Box>
);

function StatsHighlights({ stats }: { stats: PlayerStatRow[] }) {
  const { t } = useTranslation();

  const topScorers = useMemo(
    () => getTopPlayersByStat(stats, "goals"),
    [stats],
  );

  const topAssists = useMemo(
    () => getTopPlayersByStat(stats, "assists"),
    [stats],
  );

  if (topScorers.length === 0 && topAssists.length === 0) return null;

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: "action.hover" }}>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          mb: 2.5,
        }}
      >
        <TrendingUpIcon color="primary" />
        <Typography
          variant="h6"
          sx={{
            fontWeight: "bold",
          }}
        >
          {t("peladas.dashboard.summary.highlights")}
        </Typography>
      </Stack>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={{ xs: 2, sm: 1.5, md: 2 }}
        sx={{ flexWrap: "wrap" }}
      >
        {topScorers.length > 0 && (
          <HighlightCard
            title={t("common.goals")}
            players={topScorers}
            count={topScorers[0].goals}
            icon={<SportsSoccerIcon fontSize="small" />}
            color="primary"
          />
        )}
        {topAssists.length > 0 && (
          <HighlightCard
            title={t("common.assists")}
            players={topAssists}
            count={topAssists[0].assists}
            icon={<AssistantIcon fontSize="small" />}
            color="info"
          />
        )}
      </Stack>
      <Divider sx={{ mt: 2.5 }} />
    </Box>
  );
}

export default function PlayerStatsPanel({
  playerStats,
  onToggleSort,
  showHighlights,
  embedded = false,
}: Props) {
  const { t } = useTranslation();

  const content = (
    <>
      {showHighlights && <StatsHighlights stats={playerStats} />}
      {!embedded && (
        <Box
          sx={{
            bgcolor: "action.hover",
            p: 1.5,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: "bold",
            }}
          >
            {t("peladas.panel.stats.title")}
          </Typography>
        </Box>
      )}
      <TableContainer>
        <Table size="small" data-testid="player-stats-table">
          <TableHead>
            <TableRow sx={{ height: 56 }}>
              <TableCell>{t("common.player")}</TableCell>
              <TableCell
                align="center"
                sx={{ width: { xs: 36, sm: 52 }, px: { xs: 0.5, sm: 1.5 } }}
              >
                {t("common.matches_played")}
              </TableCell>
              <SortableStatHeader
                label={t("common.goals")}
                tooltip={t("peladas.panel.stats.sort.goals")}
                onSort={() => onToggleSort("goals")}
              />
              <SortableStatHeader
                label={t("common.assists_short")}
                tooltip={t("peladas.panel.stats.sort.assists")}
                onSort={() => onToggleSort("assists")}
              />
              <TableCell align="center" sx={COMPACT_HEADER_SX}>
                G+A
              </TableCell>
              <TableCell align="center" sx={COMPACT_HEADER_SX}>
                {t("common.own_goals_short")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {playerStats.map((p, index) => {
              const goalContributions = p.goals + p.assists;
              return (
                <TableRow
                  key={`pst-${p.playerId}`}
                  hover
                  sx={{
                    bgcolor: index % 2 === 1 ? "action.hover" : "inherit",
                    height: 48,
                  }}
                >
                  <TableCell sx={{ minWidth: 0 }}>
                    <Stack
                      direction="row"
                      spacing={1.25}
                      sx={{
                        alignItems: "center",
                        minWidth: 0,
                      }}
                    >
                      <SecureAvatar
                        userId={p.userId}
                        filename={p.avatar_filename}
                        sx={{
                          width: 28,
                          height: 28,
                          fontSize: "0.75rem",
                          flexShrink: 0,
                        }}
                        fallbackText={getInitials(p.name)}
                      />
                      <Tooltip title={p.name}>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{
                            fontWeight: 600,
                            maxWidth: { xs: 140, sm: 280, md: 380 },
                          }}
                        >
                          {p.name}
                        </Typography>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                  <TableCell align="center" sx={NUMERIC_CELL_SX}>
                    {p.matchesPlayed ?? "-"}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ ...NUMERIC_CELL_SX, fontWeight: "bold" }}
                  >
                    {p.goals}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ ...NUMERIC_CELL_SX, fontWeight: 500 }}
                  >
                    {p.assists}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      ...NUMERIC_CELL_SX,
                      fontWeight: 700,
                      color:
                        goalContributions > 0
                          ? "primary.main"
                          : "text.secondary",
                    }}
                  >
                    {goalContributions}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ ...NUMERIC_CELL_SX, color: "text.secondary" }}
                  >
                    {p.ownGoals}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );

  if (embedded) return content;

  return (
    <Paper variant="outlined" sx={{ overflow: "hidden" }}>
      {content}
    </Paper>
  );
}
