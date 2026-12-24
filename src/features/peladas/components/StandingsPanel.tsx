import { useMemo } from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { useTranslation } from "react-i18next";
import type { Match } from "../../../shared/api/endpoints";
import {
  formatGoalDifference,
  getMatchStageLabel,
  getMatchWinnerTeamId,
  getMathematicalChampion,
  getStandingPoints,
  isKnockoutStage,
  type StandingRow,
} from "../utils/standingsUtils";

export type { StandingRow };

interface StandingsPanelProps {
  standings: StandingRow[];
  matches?: Match[];
  /** Skips the calculation when the screen already knows the champion. */
  championTeamId?: string | null;
}

const figureSx = {
  px: { xs: 0.5, sm: 1.5 },
  fontVariantNumeric: "tabular-nums",
} as const;

/** The table of the pelada, with the knockout games on top when there are any. */
export default function StandingsPanel({
  standings,
  matches,
  championTeamId,
}: StandingsPanelProps) {
  const { t } = useTranslation();

  const champion = useMemo(
    () =>
      championTeamId !== undefined
        ? championTeamId
        : getMathematicalChampion(standings, matches)?.teamId,
    [championTeamId, standings, matches],
  );
  const knockout = useMemo(
    () => (matches ?? []).filter((match) => isKnockoutStage(match.stage)),
    [matches],
  );

  const nameOf = (teamId: string) =>
    standings.find((row) => row.teamId === teamId)?.name ||
    t("peladas.matches.team_fallback");

  return (
    <>
      {knockout.length > 0 && (
        <Box
          component="ul"
          data-testid="standings-knockout-bracket"
          sx={{ listStyle: "none", m: 0, p: 0 }}
        >
          {knockout.map((match) => {
            const winner = getMatchWinnerTeamId(match);
            const team = (teamId: string) => (
              <Box
                component="span"
                sx={{ fontWeight: winner === teamId ? 700 : 400 }}
              >
                {nameOf(teamId)}
              </Box>
            );
            return (
              <Box
                component="li"
                key={match.id}
                sx={{
                  px: 2,
                  py: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Typography
                  sx={{ fontSize: "0.8125rem", color: "text.secondary" }}
                >
                  {getMatchStageLabel(t, match.stage) || match.stage}
                </Typography>
                <Typography sx={{ overflowWrap: "anywhere" }}>
                  {team(match.home_team_id)}{" "}
                  <Box component="span" sx={{ fontWeight: 700 }}>
                    {`${match.home_score ?? 0} × ${match.away_score ?? 0}`}
                  </Box>{" "}
                  {team(match.away_team_id)}
                </Typography>
              </Box>
            );
          })}
        </Box>
      )}
      <TableContainer>
        <Table data-testid="standings-table">
          <TableHead>
            <TableRow>
              <TableCell sx={{ pl: 2, pr: 0, width: 36 }}>#</TableCell>
              <TableCell>{t("common.team")}</TableCell>
              {[
                t("common.points_short"),
                t("common.wins_short"),
                t("common.draws_short"),
                t("common.losses_short"),
                "GP",
                "SG",
              ].map((label) => (
                <TableCell key={label} align="center" sx={figureSx}>
                  {label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {standings.map((row, index) => (
              <TableRow key={row.teamId}>
                <TableCell sx={{ pl: 2, pr: 0, color: "text.secondary" }}>
                  {index + 1}
                </TableCell>
                <TableCell sx={{ fontWeight: 600, overflowWrap: "anywhere" }}>
                  {row.name || t("peladas.matches.team_fallback")}
                  {champion === row.teamId && (
                    <EmojiEventsIcon
                      titleAccess={t("common.champion")}
                      data-testid="champion-trophy-icon"
                      sx={{
                        fontSize: 18,
                        color: "gold.main",
                        ml: 0.75,
                        verticalAlign: "text-bottom",
                      }}
                    />
                  )}
                </TableCell>
                <TableCell align="center" sx={{ ...figureSx, fontWeight: 700 }}>
                  {getStandingPoints(row)}
                </TableCell>
                {[row.wins, row.draws, row.losses, row.goalsFor].map(
                  (value, column) => (
                    <TableCell key={column} align="center" sx={figureSx}>
                      {value}
                    </TableCell>
                  ),
                )}
                <TableCell align="center" sx={figureSx}>
                  {formatGoalDifference(row.goalDifference)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
