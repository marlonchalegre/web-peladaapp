import type { DragEvent, ReactNode } from "react";
import { Box, IconButton, Typography } from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import { useTranslation } from "react-i18next";
import type { Team } from "../../../../shared/api/endpoints";
import { formatDecimal } from "../../utils/formatNumber";

interface TeamPanelProps {
  team: Team;
  average: number | null;
  playerCount: number;
  playersPerTeam: number;
  onDelete?: () => void;
  onDrop?: (event: DragEvent<HTMLElement>) => void;
  children: ReactNode;
}

/** One team: name, average rating, players and the spots still open. */
export default function TeamPanel({
  team,
  average,
  playerCount,
  playersPerTeam,
  onDelete,
  onDrop,
  children,
}: TeamPanelProps) {
  const { t } = useTranslation();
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
        border: "1px solid",
        borderColor: "divider",
        borderRadius: "12px",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          minHeight: 60,
          pl: { xs: 1.5, sm: 2 },
          pr: onDelete ? 0.5 : 2,
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component="h3"
            data-testid="team-card-name"
            sx={{ fontWeight: 700, fontSize: "1.0625rem", lineHeight: 1.25 }}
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
                fontStretch: "75%",
                fontSize: "1.375rem",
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
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {children}
      </Box>
    </Box>
  );
}
