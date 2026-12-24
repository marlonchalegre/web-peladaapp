import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Checkbox,
  TextField,
  InputAdornment,
  CircularProgress,
  Typography,
  Box,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import { useTranslation } from "react-i18next";
import { api } from "../../../shared/api/client";
import { createApi, type Player } from "../../../shared/api/endpoints";
import { SecureAvatar } from "../../../shared/components/SecureAvatar";
import {
  getInitials,
  formatPosition,
  sortPlayersByPosition,
} from "../utils/playerUtils";

const endpoints = createApi(api);

type AddPlayersFromOrgDialogProps = {
  open: boolean;
  onClose: () => void;
  onAdd: (playerIds: string[]) => Promise<void>;
  organizationId: string;
  excludePlayerIds: string[];
};

export default function AddPlayersFromOrgDialog({
  open,
  onClose,
  onAdd,
  organizationId,
  excludePlayerIds,
}: AddPlayersFromOrgDialogProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orgPlayers, setOrgPlayers] = useState<Player[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");

  const handleClose = () => {
    setSelectedIds(new Set());
    setSearch("");
    onClose();
  };

  useEffect(() => {
    let active = true;
    if (open && organizationId) {
      setLoading(true);
      endpoints
        .listPlayersByOrg(organizationId)
        .then((players) => {
          if (active) setOrgPlayers(players);
        })
        .catch((err) => {
          if (active) console.error("Failed to load organization players", err);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }
    return () => {
      active = false;
    };
  }, [open, organizationId]);

  const handleToggle = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleSubmit = async () => {
    if (selectedIds.size === 0) return;
    setSubmitting(true);
    try {
      await onAdd(Array.from(selectedIds));
      handleClose();
    } catch (err) {
      console.error("Failed to add players", err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPlayers = useMemo(() => {
    const excludeSet = new Set(excludePlayerIds);
    const query = search.trim().toLowerCase();
    const available = orgPlayers.filter((p) => !excludeSet.has(p.id));
    const sorted = sortPlayersByPosition(available);
    if (!query) return sorted;
    return sorted.filter(
      (p) =>
        (p.user_name || "").toLowerCase().includes(query) ||
        (p.user_username || "").toLowerCase().includes(query),
    );
  }, [orgPlayers, excludePlayerIds, search]);

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography component="span" sx={{ font: "inherit" }}>
            {t(
              "peladas.panel.available.add_dialog.title",
              "Adicionar Jogadores da Organização",
            )}
          </Typography>
          {selectedIds.size > 0 && (
            <Chip
              label={`${selectedIds.size}`}
              size="small"
              sx={{
                height: 20,
                fontSize: "0.75rem",
                fontWeight: 700,
                bgcolor: "action.selected",
                color: "primary.main",
              }}
            />
          )}
        </Box>
        <IconButton
          onClick={handleClose}
          aria-label={t("common.actions.close", "Fechar")}
          edge="end"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Typography
          sx={{
            color: "text.secondary",
            mb: 2,
          }}
        >
          {t(
            "peladas.panel.available.add_dialog.description",
            "Selecione os jogadores que não confirmaram presença mas desejam participar agora.",
          )}
        </Typography>

        <TextField
          fullWidth
          placeholder={t(
            "peladas.panel.available.add_dialog.search_placeholder",
            "Buscar por nome...",
          )}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            mb: 2,
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon
                    fontSize="small"
                    sx={{ color: "text.secondary" }}
                  />
                </InputAdornment>
              ),
            },
          }}
        />

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress size={32} />
          </Box>
        ) : (
          <Box
            sx={{
              bgcolor: "background.paper",
              border: 1,
              borderColor: "divider",
              borderRadius: "20px",
              overflow: "hidden",
              maxHeight: 320,
              overflowY: "auto",
            }}
          >
            {filteredPlayers.length === 0 ? (
              <Typography
                align="center"
                sx={{
                  p: 4,
                  fontWeight: 500,
                  fontSize: "0.8125rem",
                  color: "text.secondary",
                }}
              >
                {t(
                  "peladas.panel.available.add_dialog.empty",
                  "Nenhum jogador disponível para adicionar.",
                )}
              </Typography>
            ) : (
              filteredPlayers.map((player, idx) => {
                const isSelected = selectedIds.has(player.id);
                return (
                  <Box
                    key={player.id}
                    onClick={() => handleToggle(player.id)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.4,
                      minHeight: 56,
                      px: 1.5,
                      py: 1,
                      cursor: "pointer",
                      bgcolor: isSelected ? "action.selected" : "transparent",
                      borderBottom:
                        idx === filteredPlayers.length - 1
                          ? "none"
                          : "1px solid",
                      borderColor: "divider",
                      "&:hover": {
                        bgcolor: "action.hover",
                      },
                      transition: "background-color 0.15s ease",
                    }}
                  >
                    <Checkbox
                      edge="start"
                      checked={isSelected}
                      tabIndex={-1}
                      disableRipple
                      size="small"
                      sx={{
                        p: 0.5,
                        color: "text.secondary",
                        "&.Mui-checked": {
                          color: "primary.main",
                        },
                      }}
                    />
                    <SecureAvatar
                      userId={player.user_id}
                      filename={player.user_avatar_filename}
                      fallbackText={getInitials(player.user_name)}
                      sx={{
                        width: 32,
                        height: 32,
                        bgcolor: "action.selected",
                        color: "text.primary",
                        fontWeight: 700,
                        fontSize: "0.75rem",
                        flexShrink: 0,
                      }}
                    />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        noWrap
                        sx={{
                          fontWeight: 600,
                          fontSize: "0.875rem",
                          lineHeight: 1.2,
                          color: "text.primary",
                        }}
                      >
                        {player.user_name || t("common.player", "Jogador")}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mt: 0.25,
                        }}
                      >
                        {player.user_username && (
                          <Typography
                            noWrap
                            sx={{
                              fontWeight: 500,
                              fontSize: "0.75rem",
                              color: "text.secondary",
                            }}
                          >
                            @{player.user_username}
                          </Typography>
                        )}
                        <Typography
                          component="span"
                          sx={{
                            fontWeight: 500,
                            fontSize: "0.75rem",
                            color: "text.secondary",
                          }}
                        >
                          {formatPosition(
                            player.position || player.user_position,
                          )}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                );
              })
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} variant="outlined">
          {t("common.actions.cancel", "Cancelar")}
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={selectedIds.size === 0 || submitting}
          startIcon={
            submitting ? <CircularProgress size={16} color="inherit" /> : null
          }
          variant="contained"
        >
          {t(
            "peladas.panel.available.add_dialog.submit",
            "Adicionar Selecionados",
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
