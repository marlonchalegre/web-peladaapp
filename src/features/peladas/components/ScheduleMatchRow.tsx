import { Box, IconButton, MenuItem, Select, Typography } from "@mui/material";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { useTranslation } from "react-i18next";
import type { Team } from "../../../shared/api/endpoints";
import type { PlannedMatch } from "../../../shared/api/types";

interface ScheduleMatchRowProps {
  match: PlannedMatch;
  index: number;
  isLast: boolean;
  teams: Team[];
  /** The opening match of "winner stays on" cannot be moved or removed. */
  isFixed: boolean;
  onChangeTeam: (index: number, side: "home" | "away", teamId: string) => void;
  onSwap: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (index: number) => void;
}

/** One planned match: both teams on a line, its actions beside or below. */
export default function ScheduleMatchRow({
  match,
  index,
  isLast,
  teams,
  isFixed,
  onChangeTeam,
  onSwap,
  onMoveUp,
  onMoveDown,
  onRemove,
}: ScheduleMatchRowProps) {
  const { t } = useTranslation();
  const isInvalid = match.home === match.away;
  const number = index + 1;

  const renderTeamSelect = (side: "home" | "away") => (
    <Select
      size="small"
      fullWidth
      error={isInvalid}
      value={match[side]}
      onChange={(event) => onChangeTeam(index, side, event.target.value)}
      data-testid={`${side}-select-${index}`}
      SelectDisplayProps={{
        "aria-label": t(`peladas.detail.schedule.team_label.${side}`, {
          number,
        }),
      }}
      sx={{ minWidth: 0, fontWeight: 600 }}
    >
      {teams.map((team) => (
        <MenuItem key={team.id} value={team.id}>
          {team.name}
        </MenuItem>
      ))}
    </Select>
  );

  return (
    <Box
      component="li"
      data-testid={`schedule-match-${index}`}
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "20px minmax(0, 1fr) 12px minmax(0, 1fr)",
          md: "32px minmax(0, 1fr) 16px minmax(0, 1fr) auto",
        },
        columnGap: 1,
        rowGap: 0.5,
        alignItems: "center",
        px: 2,
        pt: 1.5,
        pb: { xs: 0.5, md: 1.5 },
        borderBottom: isLast ? 0 : "1px solid",
        borderColor: "divider",
      }}
    >
      <Typography
        sx={{
          fontWeight: 800,
          fontStretch: "75%",
          color: isInvalid ? "error.main" : "text.secondary",
        }}
      >
        {number}
      </Typography>
      {renderTeamSelect("home")}
      <Typography
        aria-hidden="true"
        sx={{ color: "text.secondary", textAlign: "center" }}
      >
        ×
      </Typography>
      {renderTeamSelect("away")}
      <Box
        sx={{
          gridColumn: { xs: "2 / -1", md: "auto" },
          display: "flex",
          justifyContent: { xs: "space-between", md: "flex-end" },
          color: "text.secondary",
        }}
      >
        <IconButton
          color="inherit"
          onClick={() => onSwap(index)}
          data-testid={`swap-button-${index}`}
          aria-label={t("peladas.detail.schedule.action.swap", { number })}
        >
          <SwapHorizIcon fontSize="small" />
        </IconButton>
        {!isFixed && (
          <>
            <IconButton
              color="inherit"
              onClick={() => onMoveUp(index)}
              disabled={index === 0}
              aria-label={t("peladas.detail.schedule.action.up", { number })}
            >
              <ArrowUpwardIcon fontSize="small" />
            </IconButton>
            <IconButton
              color="inherit"
              onClick={() => onMoveDown(index)}
              disabled={isLast}
              aria-label={t("peladas.detail.schedule.action.down", { number })}
            >
              <ArrowDownwardIcon fontSize="small" />
            </IconButton>
            <IconButton
              color="inherit"
              onClick={() => onRemove(index)}
              data-testid={`remove-match-${index}`}
              aria-label={t("peladas.detail.schedule.action.remove", {
                number,
              })}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </>
        )}
      </Box>
      {isInvalid && (
        <Typography
          role="alert"
          variant="body2"
          sx={{ gridColumn: "2 / -1", color: "error.main", pb: 1 }}
        >
          {t("peladas.detail.schedule.error.same_team")}
        </Typography>
      )}
    </Box>
  );
}
