import { Box, IconButton, Typography } from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { useTranslation } from "react-i18next";
import type { TeamPlayer, Player } from "../../../shared/api/endpoints";
import { getPositionLabel } from "../utils/playerUtils";

interface MatchPlayerCardProps {
  player: TeamPlayer & { isEmpty?: boolean; side: "home" | "away" };
  playerName: string;
  playerData?: Player;
  stats: { goals: number; assists: number; ownGoals: number };
  finished: boolean;
  isAdmin: boolean;
  onSubClick: () => void;
}

/** A player on the pitch, with what they did in this match. */
export default function MatchPlayerCard({
  player,
  playerName,
  playerData,
  stats,
  finished,
  isAdmin,
  onSubClick,
}: MatchPlayerCardProps) {
  const { t } = useTranslation();
  const canSwap = isAdmin && !finished;

  const rowSx = {
    display: "flex",
    alignItems: "center",
    gap: 1,
    minHeight: 48,
    pl: 2,
    pr: canSwap ? 0.5 : 2,
    borderTop: "1px solid",
    borderColor: "divider",
  } as const;

  if (player.isEmpty) {
    return (
      <Box component="li" data-testid="player-row-empty" sx={rowSx}>
        <Typography
          component="span"
          sx={{ flex: 1, fontSize: "0.9375rem", color: "text.secondary" }}
        >
          {t("peladas.dashboard.empty_slot")}
        </Typography>
        {canSwap && (
          <IconButton
            onClick={onSubClick}
            data-testid="add-player-button"
            aria-label={t("peladas.matches.fill_slot", "Preencher vaga")}
            sx={{ color: "primary.main" }}
          >
            <PersonAddIcon />
          </IconButton>
        )}
      </Box>
    );
  }

  const position = getPositionLabel(
    player.is_goalkeeper
      ? "goalkeeper"
      : playerData?.position || playerData?.user_position,
    t,
  );
  const marks = [
    {
      key: "goals",
      count: stats.goals,
      label: t("peladas.matches.mark_goals", { count: stats.goals }),
      color: "primary.main",
    },
    {
      key: "assists",
      count: stats.assists,
      label: t("peladas.matches.mark_assists", { count: stats.assists }),
      color: "text.secondary",
    },
    {
      key: "own-goals",
      count: stats.ownGoals,
      label: t("peladas.matches.mark_own_goals", { count: stats.ownGoals }),
      color: "secondary.main",
    },
  ].filter((mark) => mark.count > 0);

  return (
    <Box component="li" data-testid="player-row" sx={rowSx}>
      <Box
        data-testid={`player-row-${playerName}`}
        sx={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          alignItems: "baseline",
          gap: 1,
        }}
      >
        <Typography
          component="span"
          data-testid="player-name"
          noWrap
          sx={{ fontWeight: 600, fontSize: "0.9375rem" }}
        >
          {playerName}
        </Typography>
        {position && (
          <Typography
            component="span"
            data-testid="player-position-label"
            noWrap
            sx={{
              flexShrink: 0,
              fontSize: "0.8125rem",
              color: "text.secondary",
            }}
          >
            {position}
          </Typography>
        )}
      </Box>
      {marks.length > 0 && (
        <Box
          data-testid="player-stats-container"
          sx={{ display: "flex", gap: 1, flexShrink: 0 }}
        >
          {marks.map((mark) => (
            <Typography
              key={mark.key}
              component="span"
              data-testid={`player-stat-${mark.key}`}
              sx={{
                fontWeight: 700,
                fontSize: "0.8125rem",
                whiteSpace: "nowrap",
                color: mark.color,
              }}
            >
              {mark.label}
            </Typography>
          ))}
        </Box>
      )}
      {canSwap && (
        <IconButton
          onClick={onSubClick}
          data-testid="sub-button"
          aria-label={t("peladas.matches.swap_player", {
            name: playerName,
            defaultValue: "Trocar {{name}}",
          })}
        >
          <SwapHorizIcon />
        </IconButton>
      )}
    </Box>
  );
}
