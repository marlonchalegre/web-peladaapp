import type { DragEvent, MouseEvent } from "react";
import { Box, IconButton, Typography } from "@mui/material";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { useTranslation } from "react-i18next";
import { SecureAvatar } from "../../../../shared/components/SecureAvatar";
import { formatDecimal } from "../../utils/formatNumber";
import {
  getPlayerAvatarProps,
  getPlayerPosition,
  getPositionLabel,
} from "../../utils/playerUtils";
import type { PlayerWithUser } from "./types";

interface TeamPlayerRowProps {
  player: PlayerWithUser;
  score: number | null;
  isSelf: boolean;
  /** Admins see who still owes the daily fee. */
  owesFee: boolean;
  isAdmin: boolean;
  /** On the bench the avatar is the token that flies to a team. */
  isToken?: boolean;
  onOpenMenu: (event: MouseEvent<HTMLElement>) => void;
  onDragStart: (event: DragEvent<HTMLElement>) => void;
}

/** A player in a team or on the bench. Tap the arrows, or drag, to move. */
export default function TeamPlayerRow({
  player,
  score,
  isSelf,
  owesFee,
  isAdmin,
  isToken = false,
  onOpenMenu,
  onDragStart,
}: TeamPlayerRowProps) {
  const { t } = useTranslation();
  const name = player.user?.name || t("common.positions.player");
  const position = getPositionLabel(getPlayerPosition(player), t);

  return (
    <Box
      component="li"
      data-testid="player-row"
      draggable={isAdmin}
      onDragStart={onDragStart}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        minHeight: 56,
        pl: { xs: 1.5, sm: 2 },
        pr: isAdmin ? 0.5 : 2,
        py: 0.5,
        borderTop: "1px solid",
        borderColor: "divider",
        bgcolor: isSelf ? "action.selected" : "transparent",
        cursor: isAdmin ? { md: "grab" } : "default",
      }}
    >
      <Box
        data-flight-id={isToken ? player.id : undefined}
        sx={{ position: "relative", zIndex: isToken ? 2 : undefined }}
      >
        <SecureAvatar
          {...getPlayerAvatarProps(player)}
          sx={{ width: 32, height: 32, fontSize: "0.8125rem" }}
        />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component="span"
          sx={{
            display: "block",
            fontWeight: 600,
            fontSize: "0.9375rem",
            lineHeight: 1.25,
            overflowWrap: "anywhere",
          }}
        >
          {name}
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
          {[isSelf ? t("peladas.attendance.you_label", "Você") : null, position]
            .filter(Boolean)
            .join(", ")}
          {owesFee && (
            <Box component="span" sx={{ color: "secondary.main" }}>
              {position || isSelf ? ", " : ""}
              {t("peladas.teams.fee_open", "diária em aberto")}
            </Box>
          )}
        </Typography>
      </Box>
      {score !== null && (
        <Typography
          component="span"
          aria-label={t("peladas.teams.rating_of", {
            rating: formatDecimal(score, 1),
            defaultValue: "nota {{rating}}",
          })}
          sx={{
            fontWeight: 700,
            fontStretch: "75%",
            fontSize: "1.0625rem",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatDecimal(score, 1)}
        </Typography>
      )}
      {isAdmin && (
        <IconButton
          onClick={onOpenMenu}
          aria-haspopup="menu"
          aria-label={t("peladas.teams.move_player", {
            name,
            defaultValue: "Mover {{name}}",
          })}
          data-testid="player-menu-button"
        >
          <SwapHorizIcon />
        </IconButton>
      )}
    </Box>
  );
}
