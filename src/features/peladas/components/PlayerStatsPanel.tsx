import {
  Box,
  ButtonBase,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import { useTranslation } from "react-i18next";
import { SecureAvatar } from "../../../shared/components/SecureAvatar";
import { getInitials } from "../../../shared/utils/initials";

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

interface PlayerStatsPanelProps {
  playerStats: PlayerStatRow[];
  onToggleSort: (by: "goals" | "assists") => void;
}

const figureSx = {
  px: { xs: 0.5, sm: 1.5 },
  fontVariantNumeric: "tabular-nums",
} as const;

/** What each player did in the pelada. */
export default function PlayerStatsPanel({
  playerStats,
  onToggleSort,
}: PlayerStatsPanelProps) {
  const { t } = useTranslation();

  const sortable = (by: "goals" | "assists", label: string) => (
    <TableCell align="center" sx={{ ...figureSx, py: 0 }}>
      <ButtonBase
        onClick={() => onToggleSort(by)}
        aria-label={t(`peladas.panel.stats.sort.${by}`)}
        sx={{ minHeight: 44, minWidth: 44, font: "inherit", borderRadius: 1 }}
      >
        {label}
        <SwapVertIcon sx={{ fontSize: 16 }} />
      </ButtonBase>
    </TableCell>
  );

  return (
    <TableContainer>
      <Table data-testid="player-stats-table">
        <TableHead>
          <TableRow>
            <TableCell sx={{ pl: 2 }}>{t("common.player")}</TableCell>
            <TableCell align="center" sx={figureSx}>
              {t("common.matches_played")}
            </TableCell>
            {sortable("goals", t("common.goals"))}
            {sortable("assists", t("common.assists_short"))}
            <TableCell
              align="center"
              sx={{ ...figureSx, display: { xs: "none", sm: "table-cell" } }}
            >
              G+A
            </TableCell>
            <TableCell align="center" sx={figureSx}>
              {t("common.own_goals_short")}
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {playerStats.map((player) => (
            <TableRow key={player.playerId}>
              <TableCell sx={{ pl: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    minWidth: 0,
                    fontWeight: 600,
                    lineHeight: 1.25,
                  }}
                >
                  <SecureAvatar
                    userId={player.userId}
                    filename={player.avatar_filename}
                    fallbackText={getInitials(player.name)}
                    sx={{
                      width: 32,
                      height: 32,
                      fontSize: "0.8125rem",
                      flexShrink: 0,
                    }}
                  />
                  <Box component="span" sx={{ overflowWrap: "anywhere" }}>
                    {player.name}
                  </Box>
                </Box>
              </TableCell>
              <TableCell align="center" sx={figureSx}>
                {player.matchesPlayed ?? "-"}
              </TableCell>
              <TableCell align="center" sx={{ ...figureSx, fontWeight: 700 }}>
                {player.goals}
              </TableCell>
              <TableCell align="center" sx={figureSx}>
                {player.assists}
              </TableCell>
              <TableCell
                align="center"
                sx={{ ...figureSx, display: { xs: "none", sm: "table-cell" } }}
              >
                {player.goals + player.assists}
              </TableCell>
              <TableCell align="center" sx={figureSx}>
                {player.ownGoals}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
