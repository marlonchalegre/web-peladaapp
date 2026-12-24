import { useState, useMemo, useEffect } from "react";
import {
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  InputAdornment,
  Snackbar,
  TablePagination,
  IconButton,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import StarIcon from "@mui/icons-material/Star";
import { useTranslation } from "react-i18next";
import Section from "../../../shared/components/layout/Section";
import { stackedTableSx } from "../../../shared/components/layout/stackedTable";
import RatingInput from "./RatingInput";
import { api } from "../../../shared/api/client";
import { createApi, type Player } from "../../../shared/api/endpoints";
import PlayerRadarDialog from "./PlayerRadarDialog";

const endpoints = createApi(api);

interface PlayerRatingsContentProps {
  orgId: string;
  initialPlayers: Player[];
  onUpdateSuccess?: () => void;
}

export default function PlayerRatingsContent({
  initialPlayers,
  onUpdateSuccess,
}: PlayerRatingsContentProps) {
  const { t } = useTranslation();
  const [players, setPlayers] = useState<Player[]>(initialPlayers);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [isRadarOpen, setIsRadarOpen] = useState(false);

  const handlePlayerClick = (player: Player) => {
    setSelectedPlayer(player);
    setIsRadarOpen(true);
  };

  const handleUpdatePlayer = async (
    playerId: string,
    payload: Partial<Player>,
  ) => {
    try {
      await endpoints.updatePlayer(playerId, payload);
      setPlayers((prev) =>
        prev.map((p) => (p.id === playerId ? { ...p, ...payload } : p)),
      );
      setSnackbar({
        open: true,
        message: t("organizations.ratings.save_success"),
        severity: "success",
      });
      onUpdateSuccess?.();
    } catch (err) {
      console.error("Failed to update player characteristics", err);
      setSnackbar({
        open: true,
        message: t("organizations.ratings.error.update_rating_failed"),
        severity: "error",
      });
    }
  };

  useEffect(() => {
    setPlayers(initialPlayers);
  }, [initialPlayers]);

  const handleRatingChange = async (playerId: string, newRating: number) => {
    try {
      await endpoints.updatePlayer(playerId, { grade: newRating });
      setPlayers((prev) =>
        prev.map((p) => (p.id === playerId ? { ...p, grade: newRating } : p)),
      );
      setSnackbar({
        open: true,
        message: t("organizations.ratings.save_success"),
        severity: "success",
      });
      onUpdateSuccess?.();
    } catch (err) {
      console.error("Failed to update rating", err);
      setSnackbar({
        open: true,
        message: t("organizations.ratings.error.update_rating_failed"),
        severity: "error",
      });
    }
  };

  const filteredPlayers = useMemo(() => {
    return players.filter((p) => {
      const name = p.user_name?.toLowerCase() || "";
      const username = p.user_username?.toLowerCase() || "";
      const search = searchTerm.toLowerCase();
      return name.includes(search) || username.includes(search);
    });
  }, [players, searchTerm]);

  const paginatedPlayers = useMemo(() => {
    return filteredPlayers.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage,
    );
  }, [filteredPlayers, page, rowsPerPage]);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Section
      isPage
      flush
      title={t("organizations.ratings.title")}
      description={t("organizations.ratings.subtitle")}
    >
      <Box sx={{ p: 2, borderBottom: "1px solid", borderColor: "divider" }}>
        <TextField
          fullWidth
          size="small"
          placeholder={t("organizations.ratings.search_placeholder")}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(0);
          }}
          slotProps={{
            htmlInput: {
              "aria-label": t("organizations.ratings.search_placeholder"),
            },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>
      <TableContainer
        sx={[
          stackedTableSx,
          {
            "& tbody tr": {
              gridTemplateColumns: { xs: "minmax(0, 1fr) auto auto" },
            },
          },
        ]}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t("organizations.ratings.table.player")}</TableCell>
              <TableCell align="center">
                {t("organizations.ratings.table.current_rating")}
              </TableCell>
              <TableCell align="right">
                {t("organizations.ratings.table.actions")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedPlayers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                  <Typography
                    sx={{
                      color: "text.secondary",
                    }}
                  >
                    {t("organizations.list.empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedPlayers.map((player) => (
                <TableRow key={player.id} hover>
                  <TableCell
                    onClick={() => handlePlayerClick(player)}
                    sx={{
                      cursor: "pointer",
                      transition: "background-color 0.2s",
                      "&:hover": {
                        bgcolor: "action.hover",
                      },
                    }}
                    data-testid={`player-click-zone-${player.id}`}
                  >
                    <Box sx={{ display: "flex", flexDirection: "column" }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: "medium",
                        }}
                      >
                        {player.user_name}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                        }}
                      >
                        @{player.user_username}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <RatingInput
                      value={player.grade}
                      label={t("organizations.ratings.rating_of", {
                        name: player.user_name,
                      })}
                      onCommit={(grade) => handleRatingChange(player.id, grade)}
                      data-testid={`rating-input-${player.id}`}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: 1,
                      }}
                    >
                      <Tooltip
                        title={t(
                          "common.characteristics.title",
                          "Características do Jogador",
                        )}
                      >
                        <IconButton
                          color="primary"
                          onClick={() => handlePlayerClick(player)}
                          data-testid={`edit-characteristics-btn-${player.id}`}
                          aria-label={t("organizations.ratings.skills_of", {
                            name: player.user_name,
                          })}
                        >
                          <StarIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredPlayers.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        message={snackbar.message}
      />
      <PlayerRadarDialog
        open={isRadarOpen}
        onClose={() => {
          setIsRadarOpen(false);
          setSelectedPlayer(null);
        }}
        player={selectedPlayer}
        userName={selectedPlayer?.user_name || ""}
        onUpdatePlayer={handleUpdatePlayer}
        actionLoading={false}
      />
    </Section>
  );
}
