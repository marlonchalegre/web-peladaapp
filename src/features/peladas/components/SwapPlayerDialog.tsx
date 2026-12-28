import { useState } from "react";
import { api } from "../../../shared/api/client";
import type {
  DrawTacticalTeam,
  SwapPreview,
} from "../../../shared/api/endpoints";
import SwapImpactReport from "./SwapImpactReport";
import {
  Alert,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
  Box,
  ListItemButton,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useTranslation } from "react-i18next";
import { type Player, type User } from "../../../shared/api/endpoints";
import {
  sortPlayersByPosition,
  getPlayerAvatarProps,
} from "../utils/playerUtils";
import { SecureAvatar } from "../../../shared/components/SecureAvatar";

type PlayerWithUser = Player & { user: User };

interface SwapPlayerDialogProps {
  peladaId: string;
  targetId: string;
  sourceId: string | null;
  initialTeams?: DrawTacticalTeam[];
  open: boolean;
  onClose: () => void;
  incomingPlayer: PlayerWithUser;
  targetTeamName: string;
  targetTeamPlayers: PlayerWithUser[];
  onSwap: (playerToReplaceId: string) => void;
}

export default function SwapPlayerDialog({
  peladaId,
  targetId,
  sourceId,
  initialTeams,
  open,
  onClose,
  incomingPlayer,
  targetTeamName,
  targetTeamPlayers,
  onSwap,
}: SwapPlayerDialogProps) {
  const { t } = useTranslation();

  const [selected, setSelected] = useState<PlayerWithUser | null>(null);
  const [impact, setImpact] = useState<SwapPreview | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  async function preview(player: PlayerWithUser) {
    setSelected(player);
    setFailed(false);
    setImpact(null);
    try {
      const result = await api.post<SwapPreview>(
        `/api/peladas/${peladaId}/teams/swap-preview`,
        {
          incoming_id: incomingPlayer.id,
          outgoing_id: player.id,
          target_id: targetId,
          source_id: sourceId,
        },
      );
      if (result.teams?.length) setImpact(result);
      else setFailed(true);
    } catch {
      setFailed(true);
    }
  }

  const sortedPlayers = sortPlayersByPosition(targetTeamPlayers);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: "bold" }}>
        {t(
          selected
            ? "peladas.dialog.swap.preview"
            : "peladas.dialog.swap.title",
        )}
      </DialogTitle>
      <DialogContent>
        {selected ? (
          <Stack spacing={1.5} aria-live="polite">
            <Typography sx={{ fontWeight: 700 }}>
              {incomingPlayer.user.name} ↔ {selected.user.name}
            </Typography>
            {failed ? (
              <Alert severity="error">{t("peladas.dialog.swap.error")}</Alert>
            ) : !impact ? (
              <Typography>{t("common.loading")}</Typography>
            ) : (
              <SwapImpactReport preview={impact} initialTeams={initialTeams} />
            )}
          </Stack>
        ) : (
          <>
            <Typography variant="body2" sx={{ mb: 2, color: "text.secondary" }}>
              {t("peladas.dialog.swap.description", {
                incomingPlayer: incomingPlayer.user?.name || "",
                teamName: targetTeamName,
              })}
            </Typography>
            <List sx={{ pt: 0 }}>
              {sortedPlayers.map((player) => {
                const isSamePosition =
                  incomingPlayer.user?.position &&
                  player.user?.position &&
                  incomingPlayer.user.position.toLowerCase() ===
                    player.user.position.toLowerCase();

                return (
                  <ListItem disableGutters key={player.id}>
                    <ListItemButton
                      onClick={() => preview(player)}
                      sx={{
                        borderRadius: 2,
                        border: isSamePosition
                          ? "1px solid"
                          : "1px solid transparent",
                        borderColor: isSamePosition
                          ? "primary.light"
                          : "transparent",
                        bgcolor: isSamePosition
                          ? "action.selected"
                          : "transparent",
                        "&:hover": {
                          bgcolor: isSamePosition
                            ? "action.selected"
                            : "action.hover",
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <SecureAvatar
                          {...getPlayerAvatarProps(player)}
                          sx={{
                            bgcolor: isSamePosition
                              ? "primary.main"
                              : "grey.400",
                            width: 32,
                            height: 32,
                            fontSize: "0.875rem",
                          }}
                        />
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: isSamePosition ? 800 : 500 }}
                            >
                              {player.user?.name || ""}
                            </Typography>
                            {isSamePosition && (
                              <CheckCircleIcon
                                sx={{
                                  fontSize: "1rem",
                                  color: "primary.main",
                                  opacity: 0.8,
                                }}
                              />
                            )}
                          </Box>
                        }
                        secondary={
                          player.user?.position
                            ? t(
                                `common.positions.${player.user.position.toLowerCase()}`,
                              )
                            : ""
                        }
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2, pt: 0 }}>
        {selected && (failed || impact) && (
          <Button disabled={saving} onClick={() => setSelected(null)}>
            {t("common.back")}
          </Button>
        )}
        <Button disabled={saving} onClick={onClose} color="inherit">
          {t("common.cancel")}
        </Button>
        {selected && impact && (
          <Button
            data-testid="confirm-swap"
            variant="contained"
            disabled={saving}
            onClick={() => {
              setSaving(true);
              onSwap(selected.id);
            }}
          >
            {t("peladas.dialog.swap.confirm")}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
