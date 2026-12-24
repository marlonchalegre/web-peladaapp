import {
  useParams,
  useSearchParams,
  Link as RouterLink,
} from "react-router-dom";
import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Button,
  Box,
  Container,
  Typography,
  Alert,
  Stack,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  IconButton,
} from "@mui/material";
import ShareIcon from "@mui/icons-material/Share";
import ActiveMatchDashboard from "../components/ActiveMatchDashboard";
import MatchReportSummary from "../components/MatchReportSummary";
import { CompleteChallengerDialog } from "../components/CompleteChallengerDialog";
import SupportLineupTab from "../components/SupportLineupTab";
import PeladaTabsBar from "../components/PeladaTabsBar";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/Loading";
import { usePeladaMatches } from "../hooks/usePeladaMatches";
import SessionSummarySection from "../components/SessionSummarySection";
import { isKnockoutStage } from "../utils/standingsUtils";
import PeladaTimeline from "../components/PeladaTimeline";
import EditTimelineEventDialog from "../components/EditTimelineEventDialog";
import { useAuth } from "../../../app/providers/AuthContext";
import { api } from "../../../shared/api/client";
import { createApi, type MatchEvent } from "../../../shared/api/endpoints";
import dayjs from "dayjs";
import AssessmentIcon from "@mui/icons-material/Assessment";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import GroupIcon from "@mui/icons-material/Group";
import { formatPeladaSummary } from "../utils/formatSummary";
import {
  generateExportText,
  generateAnnouncementText,
  copyToClipboard,
  type PlayerWithUser,
} from "../utils/exportUtils";
import SessionClock from "../components/live/SessionClock";
import ScoreLine from "../components/ScoreLine";
import MatchTopBar from "../components/live/MatchTopBar";
import {
  MATCH_TABS,
  matchTabFromParam,
  type MatchTabKey,
} from "../components/live/matchTabs";
import Section from "../../../shared/components/layout/Section";
import Toast from "../../../shared/components/Toast";
import ChoiceBar from "../../../shared/components/layout/ChoiceBar";
import EmptyState from "../../../shared/components/layout/EmptyState";
import { calculateElapsedMs } from "../hooks/usePeladaTimer";
import PrettyConfirmDialog from "../../../shared/components/PrettyConfirmDialog";
import OfflineSyncManager from "../components/OfflineSyncManager";
import YoutubeVideoSyncDialog from "../components/YoutubeVideoSyncDialog";

const endpoints = createApi(api);

export default function PeladaMatchesPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = matchTabFromParam(searchParams.get("tab"));
  const peladaId = id!;
  const { user } = useAuth();
  const [isOrgAdmin, setIsOrgAdmin] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const setActiveTab = useCallback(
    (tab: MatchTabKey) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (tab === "live") next.delete("tab");
        else next.set("tab", tab);
        return next;
      });
    },
    [setSearchParams],
  );
  const [resetConfirmOpen, setResetConfirmOpen] = useState<{
    type: "session" | "match";
  } | null>(null);

  // Confirmation Dialog States
  const [endMatchConfirmOpen, setEndMatchConfirmOpen] = useState<string | null>(
    null,
  );
  const [tiebreakerWinnerId, setTiebreakerWinnerId] = useState<string | null>(
    null,
  );
  const [closePeladaConfirmOpen, setClosePeladaConfirmOpen] = useState(false);
  const [youtubeDialogOpen, setYoutubeDialogOpen] = useState(false);
  const [shareMenuAnchor, setShareMenuAnchor] = useState<null | HTMLElement>(
    null,
  );

  const handleShareClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setShareMenuAnchor(event.currentTarget);
  };

  const handleShareClose = () => {
    setShareMenuAnchor(null);
  };

  const [completeChallengerOpen, setCompleteChallengerOpen] = useState(false);
  const handleCloseCompleteChallenger = useCallback(
    () => setCompleteChallengerOpen(false),
    [],
  );
  const handleOpenCompleteChallenger = useCallback(
    () => setCompleteChallengerOpen(true),
    [],
  );

  const {
    loading,
    error,
    matches,
    selectedMatch,
    setSelectedMatchId,
    pelada,
    orgPlayerIdToUserId,
    orgPlayerIdToTeamId,
    orgPlayerIdToPlayer,
    userIdToName,
    matchEvents,
    currentMatchStats,
    updatingScore,
    selectMenu,
    setSelectMenu,
    recordEvent,
    deleteEventAndRefresh,
    updateEvent,
    adjustScore,
    replacePlayerOnMatchTeam,
    addPlayerToTeam,
    endMatch,
    executeClosePelada,
    setJustFinishedMatchId,
    proceedToNextMatch,
    // Insights props
    standings,
    playerStats,
    togglePlayerSort,
    teamNameById,
    teams,
    teamPlayers,
    lineupsByMatch,
    attendance,
    // Timers
    justFinishedMatch,
    nextScheduledMatch,
    activeMatchData,
    isPeladaClosed,
    closing,
    // Timer actions
    startPeladaTimer,
    pausePeladaTimer,
    resetPeladaTimer,
    startMatchTimer,
    pauseMatchTimer,
    resetMatchTimer,
    refreshStats,
    generateSupportLineup,
    updateSupportLineup,
    rerollSupportLineup,
    notifySupportLineup,
  } = usePeladaMatches(peladaId);

  const orgPlayerNameById = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(orgPlayerIdToUserId).map(([pid, uid]) => [
          pid,
          userIdToName[uid] || pid,
        ]),
      ),
    [orgPlayerIdToUserId, userIdToName],
  );

  const isAdmin = useMemo(() => {
    return !!(
      pelada?.is_admin ||
      isOrgAdmin ||
      (user &&
        pelada?.organization_id &&
        (pelada.creator_id === user.id ||
          user.admin_orgs?.includes(pelada.organization_id)))
    );
  }, [pelada, isOrgAdmin, user]);

  const [deleteEventConfirmOpen, setDeleteEventConfirmOpen] =
    useState<MatchEvent | null>(null);
  const [editEventDialogOpen, setEditEventDialogOpen] =
    useState<MatchEvent | null>(null);
  const editEventMatch = useMemo(() => {
    if (!editEventDialogOpen) return null;
    return matches.find((m) => m.id === editEventDialogOpen.match_id) || null;
  }, [editEventDialogOpen, matches]);

  const endingMatch = useMemo(() => {
    if (!endMatchConfirmOpen) return null;
    return matches.find((item) => item.id === endMatchConfirmOpen) || null;
  }, [endMatchConfirmOpen, matches]);

  const isEndingMatchKnockoutDraw = Boolean(
    endingMatch &&
    isKnockoutStage(endingMatch.stage) &&
    (endingMatch.home_score ?? 0) === (endingMatch.away_score ?? 0),
  );

  const handleSaveEditEvent = async (
    scorerId: string,
    assistantId: string | null,
  ) => {
    if (!editEventDialogOpen) return;
    try {
      await updateEvent(
        editEventDialogOpen.match_id,
        editEventDialogOpen.id!,
        scorerId,
        assistantId,
      );
      setEditEventDialogOpen(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmDeleteEvent = async () => {
    if (!deleteEventConfirmOpen) return;
    try {
      await deleteEventAndRefresh(
        deleteEventConfirmOpen.match_id,
        deleteEventConfirmOpen.player_id,
        deleteEventConfirmOpen.event_type,
        deleteEventConfirmOpen.id,
      );
      setDeleteEventConfirmOpen(null);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (pelada?.organization_id && user && !isAdmin) {
      let cancelled = false;
      endpoints
        .listAdminsByOrganization(pelada.organization_id)
        .then((admins) => {
          if (!cancelled && admins.some((a) => a.user_id === user.id)) {
            setIsOrgAdmin(true);
          }
        })
        .catch((e) => console.error("Failed to check admin status", e));
      return () => {
        cancelled = true;
      };
    }
  }, [pelada?.organization_id, user, isAdmin]);

  const handleConfirmClosePelada = async () => {
    try {
      await executeClosePelada();
      setClosePeladaConfirmOpen(false);
      setJustFinishedMatchId(null);
      setActiveTab("standings");
    } catch {
      // Error already handled in useMatchActions
    }
  };

  const liveView = !!selectedMatch && !!activeMatchData && !!pelada;

  const handleStartPeladaTimer = async () => {
    const isFinished =
      (selectedMatch?.status || "").toLowerCase() === "finished";
    const shouldStartMatchTimer =
      selectedMatch && !isFinished && selectedMatch.timer_status !== "running";

    if (shouldStartMatchTimer) {
      await Promise.all([
        startPeladaTimer(),
        startMatchTimer(selectedMatch.id),
      ]);
    } else {
      await startPeladaTimer();
    }
  };

  const handleCopyResults = async () => {
    const text = formatPeladaSummary(
      pelada?.scheduled_at || null,
      standings,
      playerStats,
    );

    const success = await copyToClipboard(text);
    if (success) {
      setToast(t("peladas.matches.summary_copied"));
    }
  };

  const handleNotifySupportLineup = useCallback(async () => {
    if (pelada?.organization_id) {
      await notifySupportLineup(pelada.organization_id);
    }
  }, [pelada?.organization_id, notifySupportLineup]);

  const getFullTeamPlayers = () => {
    const full: Record<string, PlayerWithUser[]> = {};
    for (const [teamId, players] of Object.entries(teamPlayers)) {
      full[teamId] = players
        .map((p) => {
          const orgPlayer = orgPlayerIdToPlayer[p.player_id];
          if (!orgPlayer) return null;

          // Map flat properties from Player to the nested User object expected by exportUtils
          return {
            ...orgPlayer,
            is_goalkeeper: p.is_goalkeeper,
            user: {
              id: orgPlayer.user_id,
              name:
                orgPlayer.user_name ||
                userIdToName[orgPlayer.user_id] ||
                "Unknown",
              username: orgPlayer.user_username || "",
              email: orgPlayer.user_email || "",
              position: orgPlayer.position
                ? orgPlayer.position.toLowerCase()
                : orgPlayer.user_position
                  ? orgPlayer.user_position.toLowerCase()
                  : "unknown",
            },
          } as PlayerWithUser;
        })
        .filter((p): p is PlayerWithUser => p !== null);
    }
    return full;
  };

  const handleCopyTeams = async () => {
    const text = generateExportText(teams, getFullTeamPlayers(), {});
    const success = await copyToClipboard(text);
    if (success) {
      setToast(t("common.actions.copy_success"));
    }
  };

  const handleCopyAnnouncement = async () => {
    const text = generateAnnouncementText(teams, getFullTeamPlayers());
    const success = await copyToClipboard(text);
    if (success) {
      setToast(t("common.actions.copy_success"));
    }
  };

  const handleResetClick = (type: "session" | "match") => {
    setResetConfirmOpen({ type });
  };

  const confirmReset = async () => {
    if (!resetConfirmOpen) return;
    if (resetConfirmOpen.type === "session") {
      await resetPeladaTimer();
    } else if (resetConfirmOpen.type === "match" && selectedMatch) {
      await resetMatchTimer(selectedMatch.id);
    }
    setResetConfirmOpen(null);
  };

  const standingsContent = useMemo(
    () => (
      <Box>
        <SessionSummarySection
          standings={standings}
          playerStats={playerStats}
          onToggleSort={togglePlayerSort}
          matches={matches}
          showHighlights={isPeladaClosed}
        />
        {isAdmin && !isPeladaClosed && (
          <Section
            title={t("peladas.matches.button.close_pelada")}
            sx={{ mt: 4 }}
          >
            <Typography sx={{ color: "text.secondary", mb: 2 }}>
              {t("peladas.matches.close_confirm_desc")}
            </Typography>
            <Button
              variant="contained"
              color="error"
              onClick={() => setClosePeladaConfirmOpen(true)}
              disabled={closing}
              data-testid="close-pelada-button"
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              {closing
                ? t("common.sending")
                : t("peladas.matches.close_now", "Encerrar agora")}
            </Button>
          </Section>
        )}
      </Box>
    ),
    [
      standings,
      matches,
      isPeladaClosed,
      playerStats,
      togglePlayerSort,
      isAdmin,
      closing,
      t,
    ],
  );

  const timelineContent = useMemo(
    () => (
      <Box>
        <PeladaTimeline
          events={matchEvents}
          userIdToName={userIdToName}
          orgPlayerIdToUserId={orgPlayerIdToUserId}
          teamNameById={teamNameById}
          matches={matches}
          orgPlayerIdToTeamId={orgPlayerIdToTeamId}
          lineupsByMatch={lineupsByMatch}
          teamPlayers={teamPlayers}
          isAdmin={isAdmin}
          youtubeVideoId={pelada?.youtube_video_id}
          videoOffsetMs={pelada?.video_offset_ms}
          onEditClick={(event) => setEditEventDialogOpen(event)}
          onDeleteClick={(event) => setDeleteEventConfirmOpen(event)}
          onOpenYoutubeDialog={() => setYoutubeDialogOpen(true)}
        />
      </Box>
    ),
    [
      matchEvents,
      userIdToName,
      orgPlayerIdToUserId,
      teamNameById,
      matches,
      orgPlayerIdToTeamId,
      lineupsByMatch,
      teamPlayers,
      isAdmin,
      pelada?.youtube_video_id,
      pelada?.video_offset_ms,
    ],
  );

  const supportContent = useMemo(
    () => (
      <SupportLineupTab
        matches={matches}
        teams={teams}
        teamPlayers={teamPlayers}
        orgPlayerIdToUserId={orgPlayerIdToUserId}
        userIdToName={userIdToName}
        orgPlayerIdToPlayer={orgPlayerIdToPlayer}
        attendance={attendance}
        isAdmin={isAdmin}
        onGenerateAll={generateSupportLineup}
        onUpdateMatch={updateSupportLineup}
        onRerollMatch={rerollSupportLineup}
        onNotifyWhatsApp={
          pelada?.organization_id ? handleNotifySupportLineup : undefined
        }
      />
    ),
    [
      matches,
      teams,
      teamPlayers,
      orgPlayerIdToUserId,
      userIdToName,
      orgPlayerIdToPlayer,
      attendance,
      isAdmin,
      generateSupportLineup,
      updateSupportLineup,
      rerollSupportLineup,
      pelada?.organization_id,
      handleNotifySupportLineup,
    ],
  );

  if (error) return <Alert severity="error">{error}</Alert>;
  if (loading || !pelada)
    return <Loading message={t("peladas.matches.loading")} />;

  const dateStr = pelada.scheduled_at
    ? dayjs(pelada.scheduled_at).format("DD/MM")
    : "";
  const isMatchLive = liveView && !activeMatchData.finished && !isPeladaClosed;
  const orgPath = pelada.organization_id
    ? `/organizations/${pelada.organization_id}`
    : "/home";

  const shareButton = (
    <IconButton
      onClick={handleShareClick}
      data-testid="share-dropdown-button"
      aria-haspopup="menu"
      aria-label={t("common.share", "Compartilhar")}
    >
      <ShareIcon />
    </IconButton>
  );

  const liveScore = isMatchLive && (
    <Box
      component="button"
      type="button"
      onClick={() => setActiveTab("live")}
      data-testid="return-to-live-btn"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        columnGap: 2,
        width: "100%",
        minHeight: 48,
        mb: 3,
        px: 2,
        py: 1,
        border: 0,
        borderRadius: "20px",
        bgcolor: "hero.bg",
        color: "hero.text",
        fontFamily: "inherit",
        fontSize: "0.9375rem",
        textAlign: "left",
        cursor: "pointer",
      }}
    >
      <Box
        component="span"
        sx={{
          minWidth: 0,
          fontWeight: 700,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        <ScoreLine
          home={teamNameById[selectedMatch.home_team_id]}
          away={teamNameById[selectedMatch.away_team_id]}
          homeScore={selectedMatch.home_score}
          awayScore={selectedMatch.away_score}
        />
      </Box>
      <Box component="span" sx={{ flexShrink: 0, color: "hero.textMuted" }}>
        {t("peladas.matches.back_to_live")}
      </Box>
    </Box>
  );

  const pageTitle = {
    live: t("peladas.matches.finished_views.live"),
    standings: t("peladas.panel.standings.title"),
    sumula: t("peladas.timeline.title"),
    support: t("peladas.matches.support_lineup.title"),
  }[activeTab];

  return (
    <>
      <Toast message={toast} onClose={() => setToast(null)} />
      {isPeladaClosed ? (
        <PeladaTabsBar
          peladaId={peladaId}
          orgId={pelada.organization_id}
          orgName={pelada.organization_name}
          dateStr={dateStr}
          status={pelada.status}
          active={activeTab === "sumula" ? "results" : "matches"}
        />
      ) : (
        <MatchTopBar
          title={dateStr ? `Pelada ${dateStr}` : "Pelada"}
          backTo={orgPath}
          backLabel={pelada.organization_name}
          active={activeTab}
          onChange={setActiveTab}
          isLive={isMatchLive}
          tools={
            <>
              <SessionClock
                pelada={pelada}
                isAdmin={isAdmin}
                onStart={handleStartPeladaTimer}
                onPause={pausePeladaTimer}
                onReset={() => handleResetClick("session")}
              />
              {shareButton}
            </>
          }
        />
      )}

      <Container
        id="pelada-matches-page-container"
        sx={{ pt: { xs: 2, md: 4 }, pb: { xs: 4, md: 8 } }}
      >
        <OfflineSyncManager
          peladaId={peladaId}
          onSyncComplete={() => refreshStats()}
        />

        {isPeladaClosed && (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              mb: 3,
            }}
          >
            <Box sx={{ minWidth: 0, maxWidth: "100%" }}>
              <ChoiceBar
                label={t("peladas.matches.views_label")}
                value={activeTab}
                onChange={setActiveTab}
                options={MATCH_TABS.map((tab) => ({
                  key: tab.key,
                  testId: tab.testId,
                  label:
                    tab.key === "live"
                      ? t("peladas.matches.finished_views.live")
                      : t(tab.labelKey),
                }))}
              />
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                width: { xs: "100%", sm: "auto" },
              }}
            >
              {pelada.status === "voting" && (
                <Button
                  variant="contained"
                  component={RouterLink}
                  to={`/peladas/${peladaId}/voting`}
                  sx={{ flex: { xs: 1, sm: "none" } }}
                >
                  {t("peladas.detail.button.vote")}
                </Button>
              )}
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<ShareIcon />}
                onClick={handleShareClick}
                aria-haspopup="menu"
                data-testid="share-dropdown-button"
                sx={{ flex: { xs: 1, sm: "none" } }}
              >
                {t("common.share", "Compartilhar")}
              </Button>
            </Box>
          </Box>
        )}

        {activeTab !== "live" && (
          <>
            {liveScore}
            <Typography
              variant="h1"
              sx={{ fontSize: { xs: "1.375rem", md: "2rem" }, mb: 2 }}
            >
              {pageTitle}
            </Typography>
          </>
        )}

        <Box id="pelada-matches-tabs-content">
          {activeTab === "standings" && standingsContent}
          {activeTab === "sumula" && timelineContent}
          {activeTab === "support" && supportContent}
          {activeTab === "live" &&
            (liveView ? (
              <ActiveMatchDashboard
                match={selectedMatch}
                pelada={pelada}
                homeTeamName={teamNameById[selectedMatch!.home_team_id]}
                awayTeamName={teamNameById[selectedMatch!.away_team_id]}
                homePlayers={activeMatchData!.homePlayers}
                awayPlayers={activeMatchData!.awayPlayers}
                orgPlayerIdToUserId={orgPlayerIdToUserId}
                userIdToName={userIdToName}
                orgPlayerIdToPlayer={orgPlayerIdToPlayer}
                statsMap={currentMatchStats}
                benchPlayers={activeMatchData!.benchPlayers}
                finished={activeMatchData!.finished}
                isAdmin={isAdmin}
                updating={!!updatingScore[selectedMatch!.id]}
                selectMenu={selectMenu}
                setSelectMenu={setSelectMenu}
                playersPerTeam={pelada?.players_per_team}
                standings={standings}
                matchEvents={matchEvents}
                onNavigateToSupportTab={() => setActiveTab("support")}
                onStartMatch={async (mid) => {
                  const promises: Promise<unknown>[] = [startMatchTimer(mid)];
                  if (pelada?.timer_status !== "running") {
                    promises.push(startPeladaTimer());
                  }
                  await Promise.all(promises);
                }}
                onPauseMatch={pauseMatchTimer}
                onOpenResetConfirm={handleResetClick}
                recordEvent={(mid, pid, type, st, mt, assistantId, teamId) =>
                  recordEvent(
                    mid,
                    pid,
                    type,
                    st ??
                      calculateElapsedMs(
                        pelada?.timer_started_at,
                        pelada?.timer_accumulated_ms,
                        pelada?.timer_status,
                        isPeladaClosed,
                      ),
                    mt ??
                      calculateElapsedMs(
                        selectedMatch!.timer_started_at,
                        selectedMatch!.timer_accumulated_ms,
                        selectedMatch!.timer_status,
                        (selectedMatch!.status || "").toLowerCase() ===
                          "finished",
                      ),
                    assistantId,
                    teamId,
                  )
                }
                deleteEventAndRefresh={(mid, pid, type) =>
                  deleteEventAndRefresh(mid, pid, type)
                }
                adjustScore={adjustScore}
                replacePlayerOnTeam={(teamId, outId, inId) =>
                  replacePlayerOnMatchTeam(
                    selectedMatch!.id,
                    teamId,
                    outId,
                    inId,
                  )
                }
                addPlayerToTeam={(teamId, playerId) =>
                  addPlayerToTeam(selectedMatch!.id, teamId, playerId)
                }
                onEndMatch={() => {
                  setTiebreakerWinnerId(selectedMatch!.home_team_id);
                  setEndMatchConfirmOpen(selectedMatch!.id);
                }}
                matches={matches}
                onSelectMatch={setSelectedMatchId}
                teamNameById={teamNameById}
                playerTeamMap={orgPlayerIdToTeamId}
              />
            ) : (
              <EmptyState
                title={t("peladas.matches.empty_history")}
                description={t("peladas.matches.select_match_hint")}
              />
            ))}
        </Box>
      </Container>

      <Menu
        anchorEl={shareMenuAnchor}
        open={Boolean(shareMenuAnchor)}
        onClose={handleShareClose}
      >
        <MenuItem
          onClick={() => {
            handleCopyResults();
            handleShareClose();
          }}
        >
          <ListItemIcon>
            <AssessmentIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t("peladas.matches.share_summary")}</ListItemText>
        </MenuItem>
        {pelada?.status !== "closed" && [
          <MenuItem
            key="copy-announcement"
            onClick={() => {
              handleCopyAnnouncement();
              handleShareClose();
            }}
          >
            <ListItemIcon>
              <ContentCopyIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>
              {t("peladas.detail.button.copy_announcement")}
            </ListItemText>
          </MenuItem>,
          <MenuItem
            key="copy-teams"
            onClick={() => {
              handleCopyTeams();
              handleShareClose();
            }}
          >
            <ListItemIcon>
              <GroupIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{t("peladas.detail.button.copy_teams")}</ListItemText>
          </MenuItem>,
        ]}
      </Menu>

      {justFinishedMatch && (
        <MatchReportSummary
          open={!!justFinishedMatch}
          onClose={() => setJustFinishedMatchId(null)}
          match={justFinishedMatch}
          homeTeamName={teamNameById[justFinishedMatch.home_team_id]}
          awayTeamName={teamNameById[justFinishedMatch.away_team_id]}
          events={matchEvents.filter(
            (e) => e.match_id === justFinishedMatch.id,
          )}
          userIdToName={userIdToName}
          orgPlayerIdToUserId={orgPlayerIdToUserId}
          orgPlayerIdToTeamId={orgPlayerIdToTeamId}
          lineupsByMatch={lineupsByMatch}
          teamPlayers={teamPlayers}
          teamNameById={teamNameById}
          nextMatch={nextScheduledMatch}
          onProceedToNext={proceedToNextMatch}
          onCompleteChallenger={
            isAdmin &&
            pelada?.format === "winner_stays_on" &&
            nextScheduledMatch
              ? handleOpenCompleteChallenger
              : undefined
          }
          onClosePelada={() => setClosePeladaConfirmOpen(true)}
          isPeladaClosed={isPeladaClosed}
          isAdmin={isAdmin}
          closing={closing}
        />
      )}
      {completeChallengerOpen && (
        <CompleteChallengerDialog
          open={completeChallengerOpen}
          matchId={nextScheduledMatch?.id || null}
          teamName={
            nextScheduledMatch
              ? teamNameById[nextScheduledMatch.away_team_id] || ""
              : ""
          }
          playerNameById={orgPlayerNameById}
          onClose={handleCloseCompleteChallenger}
          onSaved={refreshStats}
        />
      )}
      {/* Pretty Confirm Dialogs */}
      <PrettyConfirmDialog
        open={Boolean(resetConfirmOpen)}
        title={t("common.confirm")}
        description={
          resetConfirmOpen?.type === "session"
            ? t(
                "peladas.matches.reset_session_confirm",
                "Tem certeza que deseja zerar o cronômetro da sessão? Isso não pode ser desfeito.",
              )
            : t(
                "peladas.matches.reset_match_confirm",
                "Tem certeza que deseja zerar o cronômetro desta partida?",
              )
        }
        onConfirm={confirmReset}
        onClose={() => setResetConfirmOpen(null)}
        severity="warning"
      />
      <PrettyConfirmDialog
        open={Boolean(endMatchConfirmOpen)}
        title={t("common.confirm")}
        description={t("peladas.matches.confirm_end_match")}
        onConfirm={() => {
          if (!endMatchConfirmOpen) return;
          endMatch(
            endMatchConfirmOpen,
            isEndingMatchKnockoutDraw && endingMatch
              ? tiebreakerWinnerId || endingMatch.home_team_id
              : undefined,
          );
        }}
        onClose={() => setEndMatchConfirmOpen(null)}
        severity="error"
      >
        {isEndingMatchKnockoutDraw && endingMatch && (
          <Box
            data-testid="knockout-tiebreaker-selector"
            sx={{
              mt: 2,
              p: 1.5,
              borderRadius: 2,
              bgcolor: "action.hover",
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography
              variant="caption"
              sx={{ fontWeight: 700, display: "block", mb: 1 }}
            >
              {t(
                "peladas.matches.knockout_tiebreaker_prompt",
                "Empate no Mata-Mata! Selecione o vencedor (Melhor Campanha ou Pênaltis):",
              )}
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                fullWidth
                variant={
                  (tiebreakerWinnerId || endingMatch.home_team_id) ===
                  endingMatch.home_team_id
                    ? "contained"
                    : "outlined"
                }
                onClick={() => setTiebreakerWinnerId(endingMatch.home_team_id)}
                data-testid="tiebreaker-winner-home"
              >
                {teamNameById[endingMatch.home_team_id]}
              </Button>
              <Button
                size="small"
                fullWidth
                variant={
                  (tiebreakerWinnerId || endingMatch.home_team_id) ===
                  endingMatch.away_team_id
                    ? "contained"
                    : "outlined"
                }
                onClick={() => setTiebreakerWinnerId(endingMatch.away_team_id)}
                data-testid="tiebreaker-winner-away"
              >
                {teamNameById[endingMatch.away_team_id]}
              </Button>
            </Stack>
          </Box>
        )}
      </PrettyConfirmDialog>
      <PrettyConfirmDialog
        open={closePeladaConfirmOpen}
        title={t("common.confirm")}
        description={t("peladas.matches.confirm_close_pelada")}
        onConfirm={handleConfirmClosePelada}
        onClose={() => setClosePeladaConfirmOpen(false)}
        severity="error"
      />
      {/* Delete Event Dialog */}
      <PrettyConfirmDialog
        open={Boolean(deleteEventConfirmOpen)}
        title={t("common.confirm")}
        description={t(
          "peladas.matches.delete_event_confirm",
          "Tem certeza que deseja deletar este evento? Se for um gol, a assistência associada também será deletada.",
        )}
        onConfirm={handleConfirmDeleteEvent}
        onClose={() => setDeleteEventConfirmOpen(null)}
        severity="error"
      />
      {/* Edit Event Dialog */}
      {Boolean(editEventDialogOpen) && (
        <EditTimelineEventDialog
          open={Boolean(editEventDialogOpen)}
          key={editEventDialogOpen?.id}
          event={editEventDialogOpen}
          match={editEventMatch}
          pelada={pelada}
          onClose={() => setEditEventDialogOpen(null)}
          onSave={handleSaveEditEvent}
          orgPlayerIdToPlayer={orgPlayerIdToPlayer}
          orgPlayerIdToUserId={orgPlayerIdToUserId}
          userIdToName={userIdToName}
          teamNameById={teamNameById}
          lineupsByMatch={lineupsByMatch}
          teamPlayers={teamPlayers}
          orgPlayerIdToTeamId={orgPlayerIdToTeamId}
          matchEvents={matchEvents}
          attendance={attendance}
        />
      )}
      {youtubeDialogOpen && (
        <YoutubeVideoSyncDialog
          open={youtubeDialogOpen}
          onClose={() => setYoutubeDialogOpen(false)}
          initialVideoId={pelada?.youtube_video_id}
          initialOffsetMs={pelada?.video_offset_ms}
          events={matchEvents}
          getPlayerName={(playerId) => orgPlayerNameById[playerId] || playerId}
          onSave={async (videoUrlOrId, offsetMs) => {
            await endpoints.updatePeladaYoutubeVideo(peladaId, {
              youtube_video_url: videoUrlOrId,
              video_offset_ms: offsetMs,
            });
            await refreshStats();
            setToast(
              t(
                "peladas.timeline.youtube.save_success",
                "Vídeo do YouTube atualizado!",
              ),
            );
          }}
        />
      )}
    </>
  );
}
