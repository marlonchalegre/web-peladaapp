import { useMemo, useState } from "react";
import { Box, Button, IconButton, Tooltip, Typography } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import OndemandVideoIcon from "@mui/icons-material/OndemandVideo";
import SyncIcon from "@mui/icons-material/Sync";
import SportsSoccerIcon from "@mui/icons-material/SportsSoccer";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";
import StarsIcon from "@mui/icons-material/Stars";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import BoltIcon from "@mui/icons-material/Bolt";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import WarningIcon from "@mui/icons-material/Warning";
import SentimentVeryDissatisfiedIcon from "@mui/icons-material/SentimentVeryDissatisfied";
import ShieldIcon from "@mui/icons-material/Shield";
import SentimentVerySatisfiedIcon from "@mui/icons-material/SentimentVerySatisfied";
import { useTranslation } from "react-i18next";
import type {
  MatchEvent,
  Match,
  MatchEventType,
} from "../../../shared/api/endpoints";
import {
  buildYoutubeWatchUrl,
  formatMs,
} from "../../../shared/utils/timeUtils";
import {
  getPlayerTeamInMatch,
  isAssistForGoal,
  resolvePlayerName,
} from "../utils/playerUtils";
import { copyToClipboard } from "../utils/exportUtils";
import ScoreLine from "./ScoreLine";
import Section from "../../../shared/components/layout/Section";
import Toast from "../../../shared/components/Toast";
import EmptyState from "../../../shared/components/layout/EmptyState";

interface GroupedEvent {
  id: string;
  timeMs: number;
  matchTimeMs: number;
  type: MatchEventType;
  goalEvent?: MatchEvent;
  assistEvent?: MatchEvent;
  standaloneEvent?: MatchEvent;
}

function groupMatchTimelineEvents(matchEvents: MatchEvent[]): GroupedEvent[] {
  const goals = matchEvents.filter(
    (e) => e.event_type === "goal" || e.event_type === "own_goal",
  );
  const assists = matchEvents.filter((e) => e.event_type === "assist");
  const customEvents = matchEvents.filter(
    (e) => !["goal", "own_goal", "assist"].includes(e.event_type),
  );

  const grouped: GroupedEvent[] = [];
  const pairedAssistIds = new Set<string>();

  goals.forEach((goal) => {
    const matchingAssist = assists.find(
      (a) => !pairedAssistIds.has(a.id!) && isAssistForGoal(a, goal),
    );

    if (matchingAssist) {
      pairedAssistIds.add(matchingAssist.id!);
    }

    grouped.push({
      id: goal.id!,
      timeMs: goal.session_time_ms ?? 0,
      matchTimeMs: goal.match_time_ms ?? 0,
      type: goal.event_type,
      goalEvent: goal,
      assistEvent: matchingAssist,
    });
  });

  assists.forEach((assist) => {
    if (!pairedAssistIds.has(assist.id!)) {
      grouped.push({
        id: assist.id!,
        timeMs: assist.session_time_ms ?? 0,
        matchTimeMs: assist.match_time_ms ?? 0,
        type: "assist",
        standaloneEvent: assist,
      });
    }
  });

  customEvents.forEach((ev) => {
    grouped.push({
      id: ev.id!,
      timeMs: ev.session_time_ms ?? 0,
      matchTimeMs: ev.match_time_ms ?? 0,
      type: ev.event_type,
      standaloneEvent: ev,
    });
  });

  return grouped.sort((a, b) => a.timeMs - b.timeMs);
}

const EVENT_LEAD_IN_MS = 10_000;

function buildYoutubeTimestampUrl(
  videoId: string,
  sessionTimeMs: number,
  videoOffsetMs?: number | null,
): string {
  const seconds = Math.max(
    0,
    Math.floor(
      (sessionTimeMs + (videoOffsetMs ?? 0) - EVENT_LEAD_IN_MS) / 1000,
    ),
  );
  return buildYoutubeWatchUrl(videoId, seconds);
}

interface PeladaTimelineProps {
  events: MatchEvent[];
  userIdToName: Record<string, string>;
  orgPlayerIdToUserId: Record<string, string>;
  teamNameById: Record<string, string>;
  matches?: Match[];
  orgPlayerIdToTeamId?: Record<string, string>;
  lineupsByMatch?: Record<string, Record<string, { player_id: string }[]>>;
  teamPlayers?: Record<string, { player_id: string }[]>;
  isAdmin?: boolean;
  youtubeVideoId?: string | null;
  videoOffsetMs?: number | null;
  onEditClick?: (event: MatchEvent) => void;
  onDeleteClick?: (event: MatchEvent) => void;
  onOpenYoutubeDialog?: () => void;
}

const EVENT_ICONS: Record<string, typeof SportsSoccerIcon> = {
  goal: SportsSoccerIcon,
  own_goal: ErrorOutlinedIcon,
  assist: StarsIcon,
  drible: BoltIcon,
  chute: LocalFireDepartmentIcon,
  falta: WarningIcon,
  furada: SentimentVeryDissatisfiedIcon,
  defesa: ShieldIcon,
  vish: SentimentVerySatisfiedIcon,
};

interface TimelineRowProps {
  groupedEvent: GroupedEvent;
  /** Side of the player's team; null when the match is unknown. */
  side: "home" | "away" | null;
  isAdmin: boolean;
  youtubeVideoId?: string | null;
  videoOffsetMs?: number | null;
  onEditClick?: (event: MatchEvent) => void;
  onDeleteClick?: (event: MatchEvent) => void;
  getPlayerName: (playerId: string) => string;
}

/** One moment of the match: minute, what happened, who did it. */
function TimelineRow({
  groupedEvent,
  side,
  isAdmin,
  youtubeVideoId,
  videoOffsetMs,
  onEditClick,
  onDeleteClick,
  getPlayerName,
}: TimelineRowProps) {
  const { t } = useTranslation();
  const event = groupedEvent.goalEvent || groupedEvent.standaloneEvent;
  const assistantId = groupedEvent.assistEvent?.player_id;
  const Icon = EVENT_ICONS[groupedEvent.type] ?? SportsSoccerIcon;
  const title = t(`common.${groupedEvent.type}`, groupedEvent.type);

  return (
    <Box
      component="li"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        minHeight: 60,
        pl: 2,
        pr: isAdmin ? 0.5 : 2,
        py: 1,
        borderTop: "1px solid",
        borderColor: "divider",
      }}
    >
      <Box sx={{ width: 56, flexShrink: 0 }}>
        <Typography
          component="span"
          sx={{
            display: "block",
            fontWeight: 700,
            fontSize: "0.9375rem",
            lineHeight: 1.25,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatMs(groupedEvent.matchTimeMs)}
        </Typography>
        <Typography
          component="span"
          title={t("peladas.timeline.export.headers.session_time")}
          sx={{
            display: "block",
            fontSize: "0.75rem",
            lineHeight: 1.25,
            color: "text.secondary",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatMs(groupedEvent.timeMs)}
        </Typography>
      </Box>
      <Icon
        aria-hidden="true"
        sx={{
          fontSize: 22,
          flexShrink: 0,
          color: side ? `${side}.main` : "text.secondary",
        }}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component="span"
          sx={{
            display: "block",
            fontWeight: 600,
            fontSize: "0.9375rem",
            lineHeight: 1.3,
            overflowWrap: "anywhere",
          }}
        >
          {`${title}: ${getPlayerName(event?.player_id || "")}`}
        </Typography>
        {assistantId && (
          <Typography
            component="span"
            sx={{
              display: "block",
              fontSize: "0.875rem",
              lineHeight: 1.3,
              color: "text.secondary",
              overflowWrap: "anywhere",
            }}
          >
            {`${t("common.assist")}: ${getPlayerName(assistantId)}`}
          </Typography>
        )}
      </Box>
      {(youtubeVideoId || (isAdmin && event)) && (
        <Box sx={{ display: "flex", flexShrink: 0, alignItems: "center" }}>
          {youtubeVideoId && (
            <Tooltip
              title={t(
                "peladas.timeline.youtube.watch_event",
                "Assistir lance no YouTube",
              )}
            >
              <IconButton
                component="a"
                href={buildYoutubeTimestampUrl(
                  youtubeVideoId,
                  groupedEvent.timeMs,
                  videoOffsetMs,
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t(
                  "peladas.timeline.youtube.watch_event",
                  "Assistir lance no YouTube",
                )}
                data-testid={`youtube-event-${groupedEvent.id}`}
                color="error"
              >
                <PlayCircleIcon sx={{ fontSize: 22 }} />
              </IconButton>
            </Tooltip>
          )}
          {isAdmin && event && (
            <>
              <IconButton
                onClick={() => onEditClick?.(event)}
                aria-label={t("peladas.timeline.edit_named", { event: title })}
                data-testid={`edit-event-${event.id}`}
              >
                <EditIcon sx={{ fontSize: 20 }} />
              </IconButton>
              <IconButton
                onClick={() => onDeleteClick?.(event)}
                aria-label={t("peladas.timeline.delete_named", {
                  event: title,
                })}
                data-testid={`delete-event-${event.id}`}
              >
                <DeleteIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </>
          )}
        </Box>
      )}
    </Box>
  );
}

export default function PeladaTimeline({
  events,
  userIdToName,
  orgPlayerIdToUserId,
  teamNameById,
  matches,
  orgPlayerIdToTeamId,
  lineupsByMatch,
  teamPlayers,
  isAdmin = false,
  youtubeVideoId,
  videoOffsetMs,
  onEditClick,
  onDeleteClick,
  onOpenYoutubeDialog,
}: PeladaTimelineProps) {
  const { t } = useTranslation();
  const [toast, setToast] = useState<string | null>(null);
  const getPlayerName = (playerId: string) =>
    resolvePlayerName(
      playerId,
      undefined,
      orgPlayerIdToUserId,
      userIdToName,
      t("common.positions.player"),
    );

  const sortedFallbackEvents = useMemo(
    () =>
      [...events].sort((a, b) => {
        if (a.session_time_ms && b.session_time_ms) {
          return a.session_time_ms - b.session_time_ms;
        }
        if (a.id && b.id) {
          return String(a.id).localeCompare(String(b.id));
        }
        return 0;
      }),
    [events],
  );

  const groupedByMatch = useMemo(() => {
    if (!matches || matches.length === 0) return [];
    const eventsByMatchId = new Map<string, MatchEvent[]>();
    for (const ev of events) {
      if (!ev.match_id) continue;
      const list = eventsByMatchId.get(ev.match_id);
      if (list) list.push(ev);
      else eventsByMatchId.set(ev.match_id, [ev]);
    }
    return (
      [...matches]
        .sort((a, b) => a.sequence - b.sequence)
        .map((match) => ({
          match,
          grouped: groupMatchTimelineEvents(
            eventsByMatchId.get(match.id) ?? [],
          ),
        }))
        // A goalless match was played too: without it the report skips a number.
        .filter(
          ({ match, grouped }) =>
            grouped.length > 0 ||
            (match.status || "").toLowerCase() === "finished",
        )
    );
  }, [matches, events]);

  const handleExportTimeline = async () => {
    const headers = [
      t("peladas.timeline.export.headers.match", "Match"),
      t("peladas.timeline.export.headers.session_time", "Session Time"),
      t("peladas.timeline.export.headers.match_time", "Match Time"),
      t("peladas.timeline.export.headers.event_type", "Event"),
      t("peladas.timeline.export.headers.player", "Player"),
      t("peladas.timeline.export.headers.assist", "Assist"),
      t("peladas.timeline.export.headers.team", "Team"),
    ];

    const rows: string[][] = [];

    const getEventTitle = (type: string) => t(`common.${type}`, type);

    if (!matches || matches.length === 0) {
      sortedFallbackEvents.forEach((event) => {
        const teamId = orgPlayerIdToTeamId
          ? orgPlayerIdToTeamId[event.player_id]
          : null;
        const teamName = teamId ? teamNameById[teamId] || "" : "";
        rows.push([
          "-",
          formatMs(event.session_time_ms),
          formatMs(event.match_time_ms),
          getEventTitle(event.event_type),
          getPlayerName(event.player_id),
          "-",
          teamName || "-",
        ]);
      });
    } else {
      groupedByMatch.forEach(({ match, grouped }) => {
        grouped.forEach((groupedEvent) => {
          const targetEvent =
            groupedEvent.goalEvent || groupedEvent.standaloneEvent;
          const playerId = targetEvent?.player_id;
          const teamId = playerId
            ? getPlayerTeamInMatch(
                playerId,
                match.id,
                match,
                lineupsByMatch,
                teamPlayers,
                orgPlayerIdToTeamId,
              )
            : null;
          const teamName = teamId ? teamNameById[teamId] || "" : "";

          const scorerId =
            groupedEvent.goalEvent?.player_id ||
            groupedEvent.standaloneEvent?.player_id;
          const scorerName = getPlayerName(scorerId || "");
          const assistantId = groupedEvent.assistEvent?.player_id;
          const assistantName = assistantId ? getPlayerName(assistantId) : "";

          rows.push([
            `${match.sequence}`,
            formatMs(groupedEvent.timeMs),
            formatMs(groupedEvent.matchTimeMs),
            getEventTitle(groupedEvent.type),
            scorerName,
            assistantName,
            teamName,
          ]);
        });
      });
    }

    const tsvContent = [
      headers.join("\t"),
      ...rows.map((row) => row.join("\t")),
    ].join("\n");

    const copied = await copyToClipboard(tsvContent);
    if (copied) {
      setToast(t("peladas.timeline.export_success"));
    }
  };

  if (events.length === 0) {
    return (
      <Section>
        <EmptyState title={t("peladas.timeline.no_events")} />
      </Section>
    );
  }

  const listSx = {
    listStyle: "none",
    m: 0,
    p: 0,
    "& > li:first-of-type": { borderTop: 0 },
  } as const;
  const rowProps = {
    isAdmin,
    youtubeVideoId,
    videoOffsetMs,
    onEditClick,
    onDeleteClick,
    getPlayerName,
  };

  return (
    <Box
      className="MuiTimeline-root"
      sx={{ display: "grid", gap: 3, gridTemplateColumns: "minmax(0,1fr)" }}
    >
      <Toast message={toast} onClose={() => setToast(null)} />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
        }}
      >
        <Typography sx={{ color: "text.secondary" }}>
          {t("peladas.dashboard.live_state.records_count", {
            count: events.length,
          })}
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          {youtubeVideoId && (
            <Button
              component="a"
              href={buildYoutubeWatchUrl(youtubeVideoId)}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              color="error"
              startIcon={<OndemandVideoIcon />}
              data-testid="watch-pelada-youtube-button"
            >
              {t("peladas.timeline.youtube.watch_full", "Assistir Pelada")}
            </Button>
          )}
          {isAdmin && onOpenYoutubeDialog && (
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<SyncIcon />}
              onClick={onOpenYoutubeDialog}
              data-testid="sync-youtube-button"
            >
              {youtubeVideoId
                ? t("peladas.timeline.youtube.sync_button", "Sincronizar Vídeo")
                : t("peladas.timeline.youtube.link_button", "Vincular Vídeo")}
            </Button>
          )}
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<ContentCopyIcon />}
            onClick={handleExportTimeline}
            data-testid="export-tabular-button"
          >
            {t("peladas.timeline.export_tabular")}
          </Button>
        </Box>
      </Box>

      {!matches || matches.length === 0 ? (
        <Section flush>
          <Box component="ul" sx={listSx}>
            {sortedFallbackEvents.map((event, index) => (
              <TimelineRow
                key={event.id || index}
                side={null}
                groupedEvent={{
                  id: event.id ?? String(index),
                  timeMs: event.session_time_ms ?? 0,
                  matchTimeMs: event.match_time_ms ?? 0,
                  type: event.event_type,
                  standaloneEvent: event,
                }}
                {...rowProps}
              />
            ))}
          </Box>
        </Section>
      ) : (
        groupedByMatch.map(({ match, grouped }) => (
          <Section
            key={match.id}
            flush
            title={
              <ScoreLine
                home={teamNameById[match.home_team_id]}
                away={teamNameById[match.away_team_id]}
                homeScore={match.home_score}
                awayScore={match.away_score}
              />
            }
            description={t("peladas.timeline.match_and_length", {
              n: match.sequence,
              length: formatMs(match.timer_accumulated_ms || 0),
            })}
          >
            {grouped.length === 0 && (
              <Typography sx={{ px: 2, py: 2, color: "text.secondary" }}>
                {t("peladas.timeline.match_without_events")}
              </Typography>
            )}
            <Box component="ul" sx={listSx} hidden={grouped.length === 0}>
              {grouped.map((groupedEvent) => {
                const playerId = (
                  groupedEvent.goalEvent || groupedEvent.standaloneEvent
                )?.player_id;
                const teamId = playerId
                  ? getPlayerTeamInMatch(
                      playerId,
                      match.id,
                      match,
                      lineupsByMatch,
                      teamPlayers,
                      orgPlayerIdToTeamId,
                    )
                  : null;
                return (
                  <TimelineRow
                    key={groupedEvent.id}
                    groupedEvent={groupedEvent}
                    side={teamId === match.away_team_id ? "away" : "home"}
                    {...rowProps}
                  />
                );
              })}
            </Box>
          </Section>
        ))
      )}
    </Box>
  );
}
