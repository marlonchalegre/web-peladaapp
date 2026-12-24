import { useState, useMemo, useCallback } from "react";
import {
  Box,
  Button,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useTranslation } from "react-i18next";
import type {
  Match,
  TeamPlayer,
  Player,
  Pelada,
  MatchEvent,
  MatchEventType,
} from "../../../shared/api/endpoints";
import ActionBar from "../../../shared/components/layout/ActionBar";
import Section from "../../../shared/components/layout/Section";
import MatchScoreHero from "./MatchScoreHero";
import MatchPlayerCard from "./MatchPlayerCard";
import PlayerSelectMenu from "./PlayerSelectMenu";
import MatchEventSheets, {
  type EventSheetState,
  type GoalSheetState,
  type OnFieldTeamPlayer,
} from "./MatchEventSheets";
import GoalCelebration from "./live/GoalCelebration";
import MatchHistoryDrawer from "./MatchHistoryDrawer";
import {
  LiveStandingsCard,
  MatchSupportRow,
  NextMatchCard,
} from "./ActiveMatchSidebarWidgets";
import {
  comparePlayersByPosition,
  resolvePlayerName,
} from "../utils/playerUtils";
import type { StandingRow } from "../utils/standingsUtils";
import { usePeladaTimer } from "../hooks/usePeladaTimer";

export type SelectMenuState = {
  teamId: string;
  forPlayerId?: string;
  type: "replace" | "add";
} | null;

type Props = {
  match: Match;
  pelada: Pelada;
  homeTeamName: string;
  awayTeamName: string;
  homePlayers: TeamPlayer[];
  awayPlayers: TeamPlayer[];
  orgPlayerIdToUserId: Record<string, string>;
  userIdToName: Record<string, string>;
  orgPlayerIdToPlayer: Record<string, Player>;
  statsMap: Record<
    string,
    { goals: number; assists: number; ownGoals: number }
  >;
  benchPlayers: Player[];
  finished: boolean;
  isAdmin: boolean;
  updating: boolean;
  selectMenu: SelectMenuState;
  setSelectMenu: React.Dispatch<React.SetStateAction<SelectMenuState>>;
  playersPerTeam?: number | null;
  standings: StandingRow[];
  matchEvents: MatchEvent[];
  // Timer actions
  onStartMatch: (id: string) => Promise<void>;
  onPauseMatch: (id: string) => Promise<void>;
  onOpenResetConfirm: (type: "session" | "match") => void;
  recordEvent: (
    matchId: string,
    playerId: string,
    type: MatchEventType,
    sessionTimeMs?: number,
    matchTimeMs?: number,
    assistantId?: string,
    teamId?: string,
  ) => Promise<void>;
  deleteEventAndRefresh: (
    matchId: string,
    playerId: string,
    type: MatchEventType,
    eventId?: string,
  ) => Promise<void>;
  adjustScore?: (
    matchId: string,
    team: "home" | "away",
    delta: 1 | -1,
  ) => Promise<void>;
  replacePlayerOnTeam: (
    teamId: string,
    outPlayerId: string,
    inPlayerId: string,
  ) => Promise<void>;
  addPlayerToTeam: (teamId: string, playerId: string) => Promise<void>;
  onEndMatch: () => void;
  // History
  matches: Match[];
  onSelectMatch: (id: string) => void;
  teamNameById: Record<string, string>;
  onNavigateToSupportTab?: () => void;
  playerTeamMap?: Record<string, string>;
};

export const MATCH_MIRROR_STORAGE_KEY = "pelada_match_mirror_sides";

export default function ActiveMatchDashboard(props: Props) {
  const {
    match,
    pelada,
    homeTeamName,
    awayTeamName,
    homePlayers,
    awayPlayers,
    orgPlayerIdToUserId,
    userIdToName,
    orgPlayerIdToPlayer,
    statsMap,
    benchPlayers,
    finished,
    isAdmin,
    updating,
    selectMenu,
    setSelectMenu,
    playersPerTeam,
    standings,
    onStartMatch,
    onPauseMatch,
    onOpenResetConfirm,
    recordEvent,
    adjustScore,
    replacePlayerOnTeam,
    addPlayerToTeam,
    onEndMatch,
    matches,
    onSelectMatch,
    teamNameById,
    onNavigateToSupportTab,
    playerTeamMap,
  } = props;

  const { t } = useTranslation();
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down("md"));
  const [historyOpen, setHistoryOpen] = useState(false);

  const [goalSheet, setGoalSheet] = useState<GoalSheetState>(null);
  const [eventSheet, setEventSheet] = useState<EventSheetState>(null);

  const [isMirrored, setIsMirrored] = useState<boolean>(() => {
    try {
      return localStorage.getItem(MATCH_MIRROR_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const handleToggleMirror = useCallback(() => {
    setIsMirrored((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(MATCH_MIRROR_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const leftSide = isMirrored ? "away" : "home";
  const rightSide = isMirrored ? "home" : "away";

  const [isEditing, setIsEditing] = useState(false);
  const finishedMatch = (match.status || "").toLowerCase() === "finished";
  const isMatchFinished = finished || finishedMatch;
  const effectiveFinished = isEditing ? false : isMatchFinished;

  const matchTimer = usePeladaTimer(
    match.timer_started_at,
    match.timer_accumulated_ms,
    match.timer_status,
    finishedMatch,
    () => onStartMatch(match.id),
    () => onPauseMatch(match.id),
  );

  const clockLabel = matchTimer.formattedTime.substring(3);

  const getPlayerName = useCallback(
    (pid: string) =>
      resolvePlayerName(
        pid,
        orgPlayerIdToPlayer,
        orgPlayerIdToUserId,
        userIdToName,
        t("common.positions.player"),
      ),
    [orgPlayerIdToPlayer, orgPlayerIdToUserId, userIdToName, t],
  );

  const canRecord = isAdmin && !effectiveFinished;

  /* ---------- lineup ---------- */

  const targetCount = useMemo(() => {
    let base = Number(playersPerTeam || 0);
    if (pelada.fixed_goalkeepers && base > 0) {
      base += 1;
    }
    return Math.max(base, homePlayers.length, awayPlayers.length);
  }, [
    playersPerTeam,
    pelada.fixed_goalkeepers,
    homePlayers.length,
    awayPlayers.length,
  ]);

  const generateTeamList = useCallback(
    (
      players: TeamPlayer[],
      side: "home" | "away",
      teamId: string,
    ): OnFieldTeamPlayer[] => {
      const sortedPlayers = [...players].sort((a, b) =>
        comparePlayersByPosition(
          {
            ...orgPlayerIdToPlayer[a.player_id],
            is_goalkeeper: a.is_goalkeeper,
            name: getPlayerName(a.player_id),
          },
          {
            ...orgPlayerIdToPlayer[b.player_id],
            is_goalkeeper: b.is_goalkeeper,
            name: getPlayerName(b.player_id),
          },
        ),
      );

      const list: OnFieldTeamPlayer[] = sortedPlayers.map((p) => ({
        ...p,
        side,
        teamId,
        isEmpty: false,
      }));
      if (targetCount > 0 && players.length < targetCount) {
        const missing = targetCount - players.length;
        for (let i = 0; i < missing; i++) {
          list.push({
            player_id: String(-1 * (i + 1 + (side === "home" ? 0 : 100))),
            team_id: teamId,
            is_goalkeeper: false,
            side,
            teamId,
            isEmpty: true,
          });
        }
      }
      return list;
    },
    [orgPlayerIdToPlayer, getPlayerName, targetCount],
  );

  const homeList = useMemo(
    () => generateTeamList(homePlayers, "home", match.home_team_id),
    [homePlayers, match.home_team_id, generateTeamList],
  );
  const awayList = useMemo(
    () => generateTeamList(awayPlayers, "away", match.away_team_id),
    [awayPlayers, match.away_team_id, generateTeamList],
  );

  const allOnFieldPlayers = useMemo(
    () => [...homeList, ...awayList].filter((p) => !p.isEmpty),
    [homeList, awayList],
  );

  const nextMatch = useMemo(() => {
    return (
      matches
        .filter((m) => m.status === "scheduled" && m.sequence > match.sequence)
        .sort((a, b) => a.sequence - b.sequence)[0] || null
    );
  }, [matches, match.sequence]);

  const currentMatch = useMemo(() => {
    if (
      (pelada?.status || "").toLowerCase() === "closed" ||
      matches.length === 0
    ) {
      return null;
    }
    const running = matches.find((m) => m.status === "running");
    if (running) return running;
    return (
      matches
        .filter((m) => m.status === "scheduled")
        .sort((a, b) => a.sequence - b.sequence)[0] || null
    );
  }, [matches, pelada?.status]);

  /* ---------- sections ---------- */

  const nameOf = (side: "home" | "away") =>
    side === "home" ? homeTeamName : awayTeamName;

  const teamSection = (side: "home" | "away") => (
    <Section
      flush
      data-testid={`${side}-team-match-section`}
      title={
        <Box
          component="span"
          sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}
        >
          <Box
            component="span"
            sx={{
              width: 12,
              height: 12,
              borderRadius: "4px",
              bgcolor: `${side}.main`,
              flexShrink: 0,
            }}
          />
          {nameOf(side)}
        </Box>
      }
    >
      <Box
        component="ul"
        sx={{
          listStyle: "none",
          m: 0,
          p: 0,
          "& > li:first-of-type": { borderTop: 0 },
        }}
      >
        {(side === "home" ? homeList : awayList).map((p) => (
          <MatchPlayerCard
            key={p.player_id}
            player={p}
            playerName={getPlayerName(p.player_id)}
            playerData={orgPlayerIdToPlayer[p.player_id]}
            stats={
              statsMap[p.player_id] || { goals: 0, assists: 0, ownGoals: 0 }
            }
            finished={effectiveFinished}
            isAdmin={isAdmin}
            onSubClick={() =>
              setSelectMenu({
                teamId: p.teamId,
                forPlayerId: p.player_id,
                type: p.isEmpty ? "add" : "replace",
              })
            }
          />
        ))}
      </Box>
    </Section>
  );

  const goalButton = (side: "home" | "away") => (
    <Button
      variant="contained"
      color={side}
      onClick={() => setGoalSheet({ side, step: "scorer" })}
      data-testid={`goal-button-${side}`}
      sx={{
        flex: 1,
        minWidth: 0,
        minHeight: { xs: 56, md: 60 },
        flexDirection: "column",
        lineHeight: 1.2,
        px: 1,
      }}
    >
      <Box
        component="span"
        sx={{ fontWeight: 800, fontStretch: "75%", fontSize: "1.25rem" }}
      >
        {t("peladas.matches.goal", "Gol")}
      </Box>
      <Typography
        component="span"
        noWrap
        sx={{ maxWidth: "100%", fontSize: "0.8125rem", fontWeight: 500 }}
      >
        {nameOf(side)}
      </Typography>
    </Button>
  );

  const recordActions = canRecord && (
    <>
      {goalButton(leftSide)}
      {goalButton(rightSide)}
      <Button
        variant="outlined"
        color="inherit"
        startIcon={isPhone ? undefined : <AddIcon />}
        onClick={() => setEventSheet({ step: "type" })}
        data-testid="record-event-inline-button"
        sx={{
          minHeight: { xs: 56, md: 60 },
          flex: { xs: "0 0 88px !important", md: "0 0 180px" },
          px: 1,
          lineHeight: 1.2,
        }}
      >
        {t("peladas.dashboard.live_state.other_event")}
      </Button>
    </>
  );

  return (
    <>
      <GoalCelebration
        matchId={match.id}
        homeScore={match.home_score ?? 0}
        awayScore={match.away_score ?? 0}
        homeName={homeTeamName}
        awayName={awayTeamName}
      />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0,1fr)",
            md: "minmax(0,1fr) 320px",
          },
          gap: { xs: 3, md: 4 },
          alignItems: "start",
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <MatchScoreHero
            match={match}
            homeTeamName={homeTeamName}
            awayTeamName={awayTeamName}
            isAdmin={isAdmin}
            isPeladaClosed={["closed", "voting"].includes(
              (pelada.status || "").toLowerCase(),
            )}
            totalMatches={matches.length}
            standings={standings}
            clockLabel={clockLabel}
            running={matchTimer.status === "running"}
            onToggleHistory={() => setHistoryOpen(true)}
            onToggleRun={() => {
              if (matchTimer.status === "running") matchTimer.pause?.();
              else matchTimer.start?.();
            }}
            onOpenResetConfirm={onOpenResetConfirm}
            onEndMatch={onEndMatch}
            updating={updating}
            finished={isMatchFinished}
            isEditing={isEditing}
            onToggleEdit={() => setIsEditing(!isEditing)}
            isMirrored={isMirrored}
            onToggleMirror={handleToggleMirror}
          />
          {recordActions && !isPhone && (
            <Box sx={{ display: "flex", gap: 1.5, mt: 2 }}>{recordActions}</Box>
          )}
          <Box
            data-testid="on-field-card"
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "minmax(0,1fr)",
                sm: "repeat(2, minmax(0,1fr))",
              },
              gap: 3,
              mt: 3,
            }}
          >
            {teamSection(leftSide)}
            {teamSection(rightSide)}
          </Box>
        </Box>
        <Box sx={{ display: "grid", gap: 3, minWidth: 0 }}>
          <NextMatchCard nextMatch={nextMatch} teamNameById={teamNameById} />
          <LiveStandingsCard
            standings={standings}
            homeTeamId={match.home_team_id}
            awayTeamId={match.away_team_id}
          />
          <MatchSupportRow
            match={match}
            getPlayerName={getPlayerName}
            onNavigateToSupportTab={onNavigateToSupportTab}
          />
        </Box>
      </Box>

      {recordActions && isPhone && (
        <ActionBar aboveNav={false}>{recordActions}</ActionBar>
      )}

      {/* Seletor de Substituição */}
      {selectMenu && (
        <PlayerSelectMenu
          teamId={selectMenu.teamId}
          benchPlayers={benchPlayers}
          onClose={() => setSelectMenu(null)}
          onSelect={(pid) => {
            if (selectMenu.type === "add") {
              addPlayerToTeam(selectMenu.teamId, pid);
            } else {
              replacePlayerOnTeam(
                selectMenu.teamId,
                selectMenu.forPlayerId!,
                pid,
              );
            }
          }}
          getPlayerName={getPlayerName}
        />
      )}

      <MatchEventSheets
        match={match}
        homeTeamName={homeTeamName}
        awayTeamName={awayTeamName}
        homeList={homeList}
        awayList={awayList}
        allOnFieldPlayers={allOnFieldPlayers}
        orgPlayerIdToPlayer={orgPlayerIdToPlayer}
        getPlayerName={getPlayerName}
        clockLabel={clockLabel}
        playerTeamMap={playerTeamMap}
        goalSheet={goalSheet}
        setGoalSheet={setGoalSheet}
        eventSheet={eventSheet}
        setEventSheet={setEventSheet}
        recordEvent={recordEvent}
        adjustScore={adjustScore}
      />

      <MatchHistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        matches={matches}
        selectedMatchId={match.id}
        currentMatchId={currentMatch?.id}
        teamNameById={teamNameById}
        onSelectMatch={onSelectMatch}
      />
    </>
  );
}
