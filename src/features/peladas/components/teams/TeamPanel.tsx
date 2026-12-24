import type { DragEvent, ReactNode } from "react";
import { Box, IconButton, Typography } from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import { useTranslation } from "react-i18next";
import type { Team } from "../../../../shared/api/endpoints";
import { rise } from "../../../../shared/utils/motion";
import { formatDecimal } from "../../utils/formatNumber";
import LineupPitch from "./LineupPitch";
import type { PlayerWithUser } from "./types";

interface TeamPanelProps {
  team: Team;
  average: number | null;
  players: PlayerWithUser[];
  playersPerTeam: number;
  onDelete?: () => void;
  onDrop?: (event: DragEvent<HTMLElement>) => void;
  /** The rows of the list; without them the pitch stands alone. */
  children?: ReactNode;
}

/** One team: name, average rating, players and the spots still open. */
export default function TeamPanel({
  team,
  average,
  players,
  playersPerTeam,
  onDelete,
  onDrop,
  children,
}: TeamPanelProps) {
  const { t } = useTranslation();
  const playerCount = players.length;
  const openSpots = Math.max(0, playersPerTeam - playerCount);

  return (
    <Box
      component="section"
      aria-label={team.name}
      data-testid="team-card"
      onDragOver={(event) => onDrop && event.preventDefault()}
      onDrop={onDrop}
      sx={{
        minWidth: 0,
        bgcolor: "background.paper",
        boxShadow: "var(--shadow-card)",
        borderRadius: "20px",
        overflow: "hidden",
        animation: rise(),
        // Tokens may cross the edge while they fly to their new team.
        "[data-flying='true'] &": { overflow: "visible" },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          minHeight: 72,
          pl: { xs: 1.5, sm: 2 },
          pr: onDelete ? 0.5 : 2,
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component="h3"
            data-testid="team-card-name"
            sx={{
              fontWeight: 800,
              fontStretch: "110%",
              fontSize: "1.25rem",
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            {team.name}
          </Typography>
          <Typography
            sx={{
              fontSize: "0.8125rem",
              color: openSpots > 0 ? "secondary.main" : "text.secondary",
            }}
          >
            {openSpots > 0
              ? t("peladas.teams.open_spots", {
                  count: openSpots,
                  defaultValue: "Faltam {{count}} jogadores",
                })
              : t("peladas.teams.player_count", {
                  count: playerCount,
                  defaultValue: "{{count}} jogadores",
                })}
          </Typography>
        </Box>
        {average !== null && (
          <Box sx={{ textAlign: "right" }}>
            <Typography
              component="span"
              sx={{
                display: "block",
                fontWeight: 800,
                fontStretch: "66%",
                fontSize: "2rem",
                lineHeight: 1,
              }}
            >
              {formatDecimal(average, 1)}
            </Typography>
            <Typography
              component="span"
              sx={{ fontSize: "0.8125rem", color: "text.secondary" }}
            >
              {t("peladas.teams.average", "média")}
            </Typography>
          </Box>
        )}
        {onDelete && (
          <IconButton
            onClick={onDelete}
            aria-label={t("peladas.teams.delete_team", {
              name: team.name,
              defaultValue: "Excluir {{name}}",
            })}
            data-testid="delete-team-button"
          >
            <DeleteOutlineIcon />
          </IconButton>
        )}
      </Box>
      {playerCount > 0 && <LineupPitch players={players} />}
      {children && (
        <Box
          component="ul"
          sx={{
            listStyle: "none",
            m: 0,
            p: 0,
            "& > li:first-of-type": { borderTop: 0 },
          }}
        >
          {children}
        </Box>
      )}
    </Box>
  );
}
