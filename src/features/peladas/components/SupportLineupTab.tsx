import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import CasinoIcon from "@mui/icons-material/Casino";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import type {
  Match,
  Team,
  TeamPlayer,
  Player,
  Attendance,
} from "../../../shared/api/endpoints";
import { SecureAvatar } from "../../../shared/components/SecureAvatar";
import ChoiceBar from "../../../shared/components/layout/ChoiceBar";
import Section from "../../../shared/components/layout/Section";
import PrettyConfirmDialog from "../../../shared/components/PrettyConfirmDialog";
import {
  resolvePlayerName,
  getAttendancePlayerId,
  getPlayerInitials,
} from "../utils/playerUtils";

interface Props {
  matches: Match[];
  teams: Team[];
  teamPlayers: Record<string, TeamPlayer[]>;
  orgPlayerIdToUserId: Record<string, string>;
  userIdToName: Record<string, string>;
  orgPlayerIdToPlayer: Record<string, Player>;
  attendance: Attendance[];
  isAdmin: boolean;
  onGenerateAll: () => Promise<void>;
  onUpdateMatch: (
    matchId: string,
    data: {
      support_camera_player_id?: string | null;
      support_stats_player_id?: string | null;
    },
  ) => Promise<void>;
  onRerollMatch: (matchId: string) => Promise<void>;
  onNotifyWhatsApp?: () => Promise<void>;
}

const AVATAR_SX = { width: 32, height: 32, fontSize: "0.8125rem" } as const;

type Duty = "camera" | "stats";

const DUTY_FIELD = {
  camera: "support_camera_player_id",
  stats: "support_stats_player_id",
} as const;

export default function SupportLineupTab({
  matches,
  teams,
  teamPlayers,
  orgPlayerIdToUserId,
  userIdToName,
  orgPlayerIdToPlayer,
  attendance,
  isAdmin,
  onGenerateAll,
  onUpdateMatch,
  onRerollMatch,
  onNotifyWhatsApp,
}: Props) {
  const { t } = useTranslation();

  const [confirmRerollAllOpen, setConfirmRerollAllOpen] = useState(false);
  const [confirmNotifyOpen, setConfirmNotifyOpen] = useState(false);
  const [matchToReroll, setMatchToReroll] = useState<{
    id: string;
    sequence: number;
  } | null>(null);
  const [loadingMatchId, setLoadingMatchId] = useState<string | null>(null);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [notifySuccess, setNotifySuccess] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const notifyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (notifyTimeoutRef.current) {
        clearTimeout(notifyTimeoutRef.current);
      }
    };
  }, []);

  const teamNameById = useMemo(() => {
    const m: Record<string, string> = {};
    for (const team of teams) {
      m[team.id] = team.name;
    }
    return m;
  }, [teams]);

  const playerTeamMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const [teamId, players] of Object.entries(teamPlayers)) {
      for (const p of players) {
        m[p.player_id] = teamId;
      }
    }
    return m;
  }, [teamPlayers]);

  const confirmedPlayerIds = useMemo(() => {
    const set = new Set<string>();
    for (const a of attendance) {
      const s = String(a.status || a.Status || "")
        .trim()
        .toLowerCase();
      if (s === "confirmed") {
        const pid = getAttendancePlayerId(a);
        if (pid) set.add(pid);
      }
    }
    return set;
  }, [attendance]);

  const dutyStats = useMemo(() => {
    const counts: Record<
      string,
      { camera: number; stats: number; total: number }
    > = {};

    for (const m of matches) {
      if (m.support_camera_player_id) {
        const c = counts[m.support_camera_player_id] || {
          camera: 0,
          stats: 0,
          total: 0,
        };
        c.camera += 1;
        c.total += 1;
        counts[m.support_camera_player_id] = c;
      }
      if (m.support_stats_player_id) {
        const s = counts[m.support_stats_player_id] || {
          camera: 0,
          stats: 0,
          total: 0,
        };
        s.stats += 1;
        s.total += 1;
        counts[m.support_stats_player_id] = s;
      }
    }
    return counts;
  }, [matches]);

  const getPlayerName = useCallback(
    (playerId: string) =>
      resolvePlayerName(
        playerId,
        orgPlayerIdToPlayer,
        orgPlayerIdToUserId,
        userIdToName,
        t("common.positions.player"),
      ),
    [orgPlayerIdToPlayer, orgPlayerIdToUserId, userIdToName, t],
  );

  const eligibleRestingByMatchId = useMemo(() => {
    const map = new Map<
      string,
      Array<{
        id: string;
        name: string;
        teamName: string;
        dutyCount: number;
      }>
    >();
    if (!isAdmin) return map;

    const cacheByPair = new Map<
      string,
      Array<{
        id: string;
        name: string;
        teamName: string;
        dutyCount: number;
      }>
    >();

    for (const match of matches) {
      const pairKey = `${match.home_team_id}:${match.away_team_id}`;
      let list = cacheByPair.get(pairKey);
      if (!list) {
        const playingTeamIds = new Set([
          match.home_team_id,
          match.away_team_id,
        ]);
        const restingTeams = teams.filter(
          (team) => !playingTeamIds.has(team.id),
        );
        const restingTeamIds = new Set(restingTeams.map((team) => team.id));

        const players: Array<{
          id: string;
          name: string;
          teamName: string;
          dutyCount: number;
        }> = [];

        for (const [teamId, tPlayers] of Object.entries(teamPlayers)) {
          if (restingTeamIds.has(teamId)) {
            for (const p of tPlayers) {
              if (
                confirmedPlayerIds.size === 0 ||
                confirmedPlayerIds.has(p.player_id)
              ) {
                players.push({
                  id: p.player_id,
                  name: getPlayerName(p.player_id),
                  teamName: teamNameById[teamId] || "",
                  dutyCount: dutyStats[p.player_id]?.total || 0,
                });
              }
            }
          }
        }

        list = players.sort((a, b) => {
          if (a.dutyCount !== b.dutyCount) return a.dutyCount - b.dutyCount;
          return a.name.localeCompare(b.name);
        });
        cacheByPair.set(pairKey, list);
      }
      map.set(match.id, list);
    }

    return map;
  }, [
    isAdmin,
    matches,
    teams,
    teamPlayers,
    confirmedPlayerIds,
    getPlayerName,
    teamNameById,
    dutyStats,
  ]);

  const handleRerollAll = async () => {
    try {
      setGeneratingAll(true);
      setActionError(null);
      await onGenerateAll();
      setConfirmRerollAllOpen(false);
    } catch (err: unknown) {
      setActionError(
        err instanceof Error
          ? err.message
          : t("peladas.support_lineup.save_error"),
      );
    } finally {
      setGeneratingAll(false);
    }
  };

  const handleSwapRoles = async (match: Match) => {
    if (!match.support_camera_player_id && !match.support_stats_player_id) {
      return;
    }
    if (match.support_camera_player_id === match.support_stats_player_id) {
      return;
    }
    try {
      setLoadingMatchId(match.id);
      setActionError(null);
      await onUpdateMatch(match.id, {
        support_camera_player_id: match.support_stats_player_id,
        support_stats_player_id: match.support_camera_player_id,
      });
    } catch (err: unknown) {
      setActionError(
        err instanceof Error
          ? err.message
          : t("peladas.support_lineup.save_error"),
      );
    } finally {
      setLoadingMatchId(null);
    }
  };

  const handleRerollMatch = async (matchId: string) => {
    try {
      setLoadingMatchId(matchId);
      setActionError(null);
      await onRerollMatch(matchId);
    } catch (err: unknown) {
      setActionError(
        err instanceof Error
          ? err.message
          : t("peladas.support_lineup.save_error"),
      );
    } finally {
      setLoadingMatchId(null);
    }
  };

  const handleChangeDuty = async (match: Match, duty: Duty, value: string) => {
    const field = DUTY_FIELD[duty];
    const nextId = value || null;
    if ((match[field] || null) === nextId) return;
    try {
      setLoadingMatchId(match.id);
      setActionError(null);
      await onUpdateMatch(match.id, { [field]: nextId });
    } catch (err: unknown) {
      setActionError(
        err instanceof Error
          ? err.message
          : t("peladas.support_lineup.save_error"),
      );
    } finally {
      setLoadingMatchId(null);
    }
  };

  const hasSupportAssignments = matches.some((m) =>
    Boolean(m.support_camera_player_id || m.support_stats_player_id),
  );

  const handleNotifyWhatsApp = useCallback(async () => {
    if (!onNotifyWhatsApp) return;
    setNotifying(true);
    setActionError(null);
    try {
      await onNotifyWhatsApp();
      setConfirmNotifyOpen(false);
      if (notifyTimeoutRef.current) {
        clearTimeout(notifyTimeoutRef.current);
      }
      setNotifySuccess(true);
      notifyTimeoutRef.current = setTimeout(
        () => setNotifySuccess(false),
        5000,
      );
    } catch (err: unknown) {
      setActionError(
        err instanceof Error
          ? err.message
          : t("peladas.support_lineup.notify_error"),
      );
    } finally {
      setNotifying(false);
    }
  }, [onNotifyWhatsApp, t]);

  // Players list for the duty summary bar
  const allTeamPlayersList = useMemo(() => {
    const list: Array<{
      id: string;
      name: string;
      teamName: string;
      stats: { camera: number; stats: number; total: number };
    }> = [];
    const seen = new Set<string>();

    for (const [teamId, players] of Object.entries(teamPlayers)) {
      for (const p of players) {
        if (!seen.has(p.player_id)) {
          seen.add(p.player_id);
          list.push({
            id: p.player_id,
            name: getPlayerName(p.player_id),
            teamName: teamNameById[teamId] || "",
            stats: dutyStats[p.player_id] || { camera: 0, stats: 0, total: 0 },
          });
        }
      }
    }

    return list.sort((a, b) => {
      if (b.stats.total !== a.stats.total) return b.stats.total - a.stats.total;
      return a.name.localeCompare(b.name);
    });
  }, [teamPlayers, dutyStats, teamNameById, getPlayerName]);

  const [transparencyDialogOpen, setTransparencyDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<number | "all">("all");

  const handleOpenTransparency = () => {
    setSelectedFilter("all");
    setSearchQuery("");
    setTransparencyDialogOpen(true);
  };

  const distributionBuckets = useMemo(() => {
    const map: Record<number, number> = {};
    for (const p of allTeamPlayersList) {
      const count = p.stats.total;
      map[count] = (map[count] || 0) + 1;
    }
    return Object.entries(map)
      .map(([countStr, playerCount]) => ({
        dutyCount: Number(countStr),
        playerCount,
      }))
      .sort((a, b) => b.dutyCount - a.dutyCount);
  }, [allTeamPlayersList]);

  const filteredPlayers = useMemo(() => {
    return allTeamPlayersList.filter((p) => {
      if (selectedFilter !== "all" && p.stats.total !== selectedFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesTeam = p.teamName.toLowerCase().includes(q);
        return matchesName || matchesTeam;
      }
      return true;
    });
  }, [allTeamPlayersList, selectedFilter, searchQuery]);

  const dutyLabel = (duty: Duty) => t(`peladas.support_lineup.${duty}`);

  const dutyField = (match: Match, duty: Duty) => {
    const playerId = match[DUTY_FIELD[duty]];
    const name = playerId
      ? getPlayerName(playerId)
      : t("peladas.support_lineup.unassigned");

    if (isAdmin) {
      const resting = eligibleRestingByMatchId.get(match.id) ?? [];
      const isListed =
        !playerId || resting.some((player) => player.id === playerId);
      return (
        <TextField
          select
          fullWidth
          size="small"
          label={dutyLabel(duty)}
          value={playerId || ""}
          onChange={(event) =>
            handleChangeDuty(match, duty, event.target.value)
          }
          disabled={loadingMatchId === match.id}
          sx={{ "& .MuiInputBase-root": { minHeight: 44 } }}
          data-testid={`${duty}-select-${match.sequence}`}
          slotProps={{
            inputLabel: { shrink: true },
            select: { displayEmpty: true, renderValue: () => name },
          }}
        >
          <MenuItem value="">{t("peladas.support_lineup.unassigned")}</MenuItem>
          {!isListed && <MenuItem value={playerId!}>{name}</MenuItem>}
          {resting.map((player) => (
            <MenuItem key={player.id} value={player.id}>
              {t("peladas.support_lineup.resting_option", {
                name: player.name,
                team: player.teamName,
                count: player.dutyCount,
              })}
            </MenuItem>
          ))}
        </TextField>
      );
    }

    const player = playerId ? orgPlayerIdToPlayer[playerId] : undefined;
    const teamId = playerId ? playerTeamMap[playerId] : undefined;
    return (
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}
      >
        {playerId && (
          <SecureAvatar
            userId={orgPlayerIdToUserId[playerId]}
            filename={player?.user_avatar_filename}
            fallbackText={getPlayerInitials(name)}
            sx={AVATAR_SX}
          />
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: "0.8125rem", color: "text.secondary" }}>
            {dutyLabel(duty)}
            {teamId ? `, ${teamNameById[teamId]}` : ""}
          </Typography>
          <Typography
            sx={{
              fontSize: "0.9375rem",
              fontWeight: playerId ? 600 : 400,
              color: playerId ? "text.primary" : "text.secondary",
              overflowWrap: "anywhere",
            }}
          >
            {name}
          </Typography>
        </Box>
      </Box>
    );
  };

  return (
    <Box data-testid="support-lineup-tab">
      {actionError && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setActionError(null)}
        >
          {actionError}
        </Alert>
      )}
      {notifySuccess && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setNotifySuccess(false)}
          data-testid="notify-support-success-alert"
        >
          {t("peladas.support_lineup.notify_success")}
        </Alert>
      )}

      <Typography sx={{ color: "text.secondary", maxWidth: 560 }}>
        {t("peladas.support_lineup.subtitle")}
      </Typography>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          gap: 1,
          mt: 2,
          mb: 3,
        }}
      >
        {isAdmin && onNotifyWhatsApp && (
          <Button
            variant="contained"
            startIcon={
              notifying ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <WhatsAppIcon />
              )
            }
            disabled={notifying || !hasSupportAssignments}
            onClick={() => setConfirmNotifyOpen(true)}
            data-testid="notify-whatsapp-support-button"
          >
            {t("peladas.support_lineup.notify_whatsapp_button")}
          </Button>
        )}
        {isAdmin && (
          <Button
            variant="outlined"
            color="inherit"
            startIcon={
              generatingAll ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <AutorenewIcon />
              )
            }
            disabled={generatingAll || matches.length === 0}
            onClick={() => setConfirmRerollAllOpen(true)}
            data-testid="reroll-all-support-button"
          >
            {t("peladas.support_lineup.reroll_all_button")}
          </Button>
        )}
        <Button
          variant="outlined"
          color="inherit"
          onClick={handleOpenTransparency}
          data-testid="view-participation-button"
        >
          {t("peladas.support_lineup.view_participation_button")}
        </Button>
      </Box>

      <Section flush>
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
          {matches.map((match, index) => {
            const isLoading = loadingMatchId === match.id;
            const status =
              match.status === "running"
                ? t("peladas.support_lineup.status_live")
                : match.status === "finished"
                  ? t("peladas.support_lineup.status_finished")
                  : null;
            return (
              <Box
                component="li"
                key={match.id}
                data-testid={`support-lineup-row-${match.sequence}`}
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "minmax(0,1fr) auto",
                    md: "220px minmax(0,1fr) auto",
                  },
                  gridTemplateAreas: {
                    xs: '"game actions" "duties duties"',
                    md: '"game duties actions"',
                  },
                  alignItems: "center",
                  columnGap: 2,
                  rowGap: 1.5,
                  px: 2,
                  py: 2,
                  borderTop: index ? "1px solid" : 0,
                  borderColor: "divider",
                  bgcolor:
                    match.status === "running"
                      ? "action.selected"
                      : "transparent",
                }}
              >
                <Box sx={{ gridArea: "game", minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                    {`${teamNameById[match.home_team_id] ?? ""} × ${teamNameById[match.away_team_id] ?? ""}`}
                  </Typography>
                  <Typography
                    sx={{ fontSize: "0.875rem", color: "text.secondary" }}
                  >
                    {t("peladas.support_lineup.match_number", {
                      n: match.sequence,
                    })}
                    {status && (
                      <>
                        {", "}
                        <span>{status}</span>
                      </>
                    )}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    gridArea: "duties",
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0,1fr))",
                    gap: 1.5,
                  }}
                >
                  {dutyField(match, "camera")}
                  {dutyField(match, "stats")}
                </Box>
                {isAdmin && (
                  <Box sx={{ gridArea: "actions", display: "flex", mr: -1.25 }}>
                    <IconButton
                      onClick={() => handleSwapRoles(match)}
                      disabled={isLoading}
                      aria-label={t("peladas.support_lineup.swap_roles_button")}
                      data-testid={`swap-support-roles-${match.sequence}`}
                    >
                      <SwapHorizIcon />
                    </IconButton>
                    <IconButton
                      onClick={() =>
                        setMatchToReroll({
                          id: match.id,
                          sequence: match.sequence,
                        })
                      }
                      disabled={isLoading}
                      aria-label={t(
                        "peladas.support_lineup.reroll_match_button",
                      )}
                      data-testid={`reroll-support-match-${match.sequence}`}
                    >
                      {isLoading ? (
                        <CircularProgress size={20} />
                      ) : (
                        <CasinoIcon />
                      )}
                    </IconButton>
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      </Section>

      {/* Confirmation Dialog for Re-roll All */}
      <PrettyConfirmDialog
        open={confirmRerollAllOpen}
        title={t("peladas.support_lineup.reroll_all_button")}
        description={t("peladas.support_lineup.reroll_all_confirm")}
        onClose={() => setConfirmRerollAllOpen(false)}
        onConfirm={handleRerollAll}
      />

      {/* Confirmation Dialog for WhatsApp Notification */}
      <PrettyConfirmDialog
        open={confirmNotifyOpen}
        title={t("peladas.support_lineup.confirm_notify_title")}
        description={t("peladas.support_lineup.confirm_notify_desc")}
        confirmLabel={t("peladas.support_lineup.confirm_notify_action")}
        cancelLabel={t("common.cancel", "Cancelar")}
        onClose={() => setConfirmNotifyOpen(false)}
        onConfirm={handleNotifyWhatsApp}
      />

      {/* Confirmation Dialog for Re-roll Single Match */}
      <PrettyConfirmDialog
        open={Boolean(matchToReroll)}
        title={t(
          "peladas.support_lineup.confirm_match_reroll_title",
          "Re-sortear suporte da partida {{sequence}}?",
          { sequence: matchToReroll?.sequence },
        )}
        description={t("peladas.support_lineup.confirm_match_reroll_desc")}
        confirmLabel={t("peladas.support_lineup.reroll_match_button")}
        onClose={() => setMatchToReroll(null)}
        onConfirm={async () => {
          if (matchToReroll) {
            const id = matchToReroll.id;
            setMatchToReroll(null);
            await handleRerollMatch(id);
          }
        }}
      />

      <Dialog
        open={transparencyDialogOpen}
        onClose={() => setTransparencyDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {t("peladas.support_lineup.duty_summary_title")}
          <IconButton
            aria-label={t("common.close")}
            onClick={() => setTransparencyDialogOpen(false)}
            sx={{ mr: -1 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            placeholder={t("peladas.support_lineup.search_player_placeholder")}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            sx={{ mb: 1.5 }}
            slotProps={{
              htmlInput: {
                "aria-label": t(
                  "peladas.support_lineup.search_player_placeholder",
                ),
              },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              },
            }}
          />
          <ChoiceBar
            label={t("peladas.support_lineup.duty_summary_subtitle")}
            value={String(selectedFilter)}
            onChange={(key) =>
              setSelectedFilter(key === "all" ? "all" : Number(key))
            }
            options={[
              { key: "all", label: t("peladas.support_lineup.filter_all") },
              ...distributionBuckets.map((bucket) => ({
                key: String(bucket.dutyCount),
                label: t("peladas.support_lineup.filter_times", {
                  times: bucket.dutyCount,
                  players: bucket.playerCount,
                }),
              })),
            ]}
          />
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, mt: 1 }}>
            {filteredPlayers.map((player) => (
              <Box
                component="li"
                key={player.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  minHeight: 56,
                  borderTop: "1px solid",
                  borderColor: "divider",
                }}
              >
                <SecureAvatar
                  userId={orgPlayerIdToUserId[player.id]}
                  filename={
                    orgPlayerIdToPlayer[player.id]?.user_avatar_filename
                  }
                  fallbackText={getPlayerInitials(player.name)}
                  sx={AVATAR_SX}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: "0.9375rem",
                      fontWeight: 600,
                      lineHeight: 1.3,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {player.name}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "0.8125rem",
                      lineHeight: 1.3,
                      color: "text.secondary",
                    }}
                  >
                    {player.teamName}
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontSize: "0.875rem",
                    textAlign: "right",
                    color: player.stats.total
                      ? "text.primary"
                      : "text.secondary",
                  }}
                >
                  {t("peladas.support_lineup.duty_counts", {
                    camera: player.stats.camera,
                    stats: player.stats.stats,
                  })}
                </Typography>
              </Box>
            ))}
          </Box>
          {filteredPlayers.length === 0 && (
            <Typography
              sx={{ py: 3, textAlign: "center", color: "text.secondary" }}
            >
              {t("peladas.support_lineup.no_players_found")}
            </Typography>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
