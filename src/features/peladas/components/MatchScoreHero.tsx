import { useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import ReplayIcon from "@mui/icons-material/Replay";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import HistoryIcon from "@mui/icons-material/History";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { useTranslation } from "react-i18next";
import type { Match } from "../../../shared/api/endpoints";
import PitchPanel from "../../../shared/components/layout/PitchPanel";
import {
  heroGhost,
  heroSolid,
} from "../../../shared/components/layout/heroButtons";
import { getMatchStageLabel, type StandingRow } from "../utils/standingsUtils";

type Side = "home" | "away";

interface MatchScoreHeroProps {
  match: Match;
  homeTeamName: string;
  awayTeamName: string;
  isAdmin: boolean;
  isPeladaClosed: boolean;
  totalMatches: number;
  standings: StandingRow[];
  clockLabel: string;
  running: boolean;
  onToggleHistory: () => void;
  onToggleRun: () => void;
  onOpenResetConfirm: (type: "session" | "match") => void;
  onEndMatch: () => void;
  updating: boolean;
  finished: boolean;
  isEditing: boolean;
  onToggleEdit: () => void;
  isMirrored: boolean;
  onToggleMirror: () => void;
  /** `p` where the page already has its own h1. */
  titleAs?: "h1" | "p";
}

interface HeroTeamProps {
  side: Side;
  name: string;
  /** Place in the table; absent until the team has one. */
  position: number | null;
  align: "left" | "right";
}

function HeroTeam({ side, name, position, align }: HeroTeamProps) {
  const { t } = useTranslation();
  const vest =
    side === "home"
      ? t("peladas.matches.team_orange")
      : t("peladas.matches.team_blue");

  return (
    <Box sx={{ minWidth: 0, textAlign: align }}>
      <Typography
        data-testid={`hero-${side}-name`}
        sx={{
          fontWeight: 700,
          fontSize: { xs: "1rem", sm: "1.25rem" },
          lineHeight: 1.2,
          overflowWrap: "anywhere",
        }}
      >
        {name}
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: align === "right" ? "flex-end" : "flex-start",
          gap: 0.75,
          mt: 0.5,
          fontSize: "0.8125rem",
          color: "hero.textMuted",
        }}
      >
        <Box
          component="span"
          sx={{
            width: 10,
            height: 10,
            borderRadius: "3px",
            bgcolor: `${side}.light`,
          }}
        />
        <span>{vest}</span>
        {position !== null && <span>{`${position}º`}</span>}
      </Box>
    </Box>
  );
}

/** The scoreboard: who plays, the score, the clock and what runs the match. */
export default function MatchScoreHero({
  match,
  homeTeamName,
  awayTeamName,
  isAdmin,
  isPeladaClosed,
  totalMatches,
  standings,
  clockLabel,
  running,
  onToggleHistory,
  onToggleRun,
  onOpenResetConfirm,
  onEndMatch,
  updating,
  finished: matchFinished,
  isEditing,
  onToggleEdit,
  isMirrored,
  onToggleMirror,
  titleAs = "h1",
}: MatchScoreHeroProps) {
  const { t } = useTranslation();
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const canControl = isAdmin && !matchFinished;

  const sideInfo = (side: Side) => {
    const isHome = side === "home";
    const teamId = isHome ? match.home_team_id : match.away_team_id;
    const index = standings.findIndex((row) => row.teamId === teamId);
    return {
      side,
      name: isHome ? homeTeamName : awayTeamName,
      position: index >= 0 ? index + 1 : null,
      score: (isHome ? match.home_score : match.away_score) ?? 0,
    };
  };

  const left = sideInfo(isMirrored ? "away" : "home");
  const right = sideInfo(isMirrored ? "home" : "away");
  const stageLabel = getMatchStageLabel(t, match.stage);

  const runState = matchFinished
    ? t("peladas.dashboard.status.finished")
    : running
      ? t("peladas.dashboard.live_state.running")
      : t("peladas.dashboard.live_state.paused");

  const reset = (type: "session" | "match") => {
    setMenuAnchor(null);
    onOpenResetConfirm(type);
  };

  const figure = (side: Side, score: number) => (
    <Typography
      component="span"
      sx={{
        fontWeight: 800,
        fontStretch: "68%",
        fontSize: { xs: "4rem", sm: "5.5rem" },
        lineHeight: 0.9,
        minWidth: "1ch",
        textAlign: "center",
        fontVariantNumeric: "tabular-nums",
        color: `${side}.light`,
      }}
    >
      {score}
    </Typography>
  );

  return (
    <PitchPanel data-testid="match-score-hero">
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component={titleAs}
            sx={{ fontWeight: 700, fontSize: "1rem", lineHeight: 1.3 }}
          >
            {t("peladas.matches.match_x_of_y", {
              n: match.sequence,
              m: totalMatches,
            })}
          </Typography>
          {stageLabel && (
            <Typography
              component="span"
              data-testid="match-stage-badge"
              sx={{ fontSize: "0.875rem", color: "hero.textMuted" }}
            >
              {stageLabel}
            </Typography>
          )}
        </Box>
        <IconButton
          onClick={onToggleMirror}
          data-testid="toggle-mirror-sides"
          aria-pressed={isMirrored}
          aria-label={t("peladas.dashboard.button.swap_sides")}
          sx={{ color: "hero.text" }}
        >
          <SwapHorizIcon />
        </IconButton>
        <IconButton
          onClick={onToggleHistory}
          data-testid="toggle-history-drawer"
          aria-label={t("peladas.dashboard.button.history")}
          sx={{ color: "hero.text" }}
        >
          <HistoryIcon />
        </IconButton>
        {canControl && (
          <IconButton
            onClick={(event) => setMenuAnchor(event.currentTarget)}
            data-testid="hero-options-button"
            aria-haspopup="menu"
            aria-label={t("peladas.dashboard.live_state.options")}
            sx={{ color: "hero.text", mr: { xs: -1, sm: -1.25 } }}
          >
            <MoreVertIcon />
          </IconButton>
        )}
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr) auto minmax(0,1fr)",
          alignItems: "center",
          gap: { xs: 1.5, sm: 4 },
          mt: { xs: 2, sm: 2.5 },
        }}
      >
        <HeroTeam {...left} align="right" />
        <Box
          data-testid="match-score-display"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: { xs: 1.25, sm: 2 },
          }}
        >
          {figure(left.side, left.score)}
          <Typography
            component="span"
            aria-hidden="true"
            sx={{ fontSize: "1.25rem", color: "hero.textMuted" }}
          >
            ×
          </Typography>
          {figure(right.side, right.score)}
        </Box>
        <HeroTeam {...right} align="left" />
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          mt: { xs: 2, sm: 3 },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
          <Typography
            component="span"
            data-testid="match-timer-text"
            sx={{
              fontWeight: 800,
              fontStretch: "75%",
              fontSize: "1.75rem",
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {clockLabel}
          </Typography>
          <Typography
            component="span"
            data-testid={matchFinished ? "match-status-text" : undefined}
            sx={{ fontSize: "0.875rem", color: "hero.textMuted" }}
          >
            {runState}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          {canControl && (
            <>
              <Button
                onClick={onToggleRun}
                data-testid={
                  running
                    ? "pause-match-timer-button"
                    : "start-match-timer-button"
                }
                sx={heroSolid}
              >
                {running
                  ? t("peladas.dashboard.live_state.pause")
                  : t("peladas.dashboard.live_state.resume")}
              </Button>
              <Button
                onClick={onEndMatch}
                data-testid="end-match-button"
                disabled={updating}
                startIcon={
                  updating ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : undefined
                }
                sx={heroGhost}
              >
                {t("peladas.dashboard.live_state.end_match")}
              </Button>
            </>
          )}
          {isAdmin && matchFinished && (
            <Button
              onClick={onToggleEdit}
              data-testid={
                isEditing ? "finish-editing-button" : "edit-match-button"
              }
              sx={isEditing ? heroSolid : heroGhost}
            >
              {isEditing
                ? t("peladas.dashboard.button.finish_editing")
                : t("peladas.dashboard.button.edit_match")}
            </Button>
          )}
        </Box>
      </Box>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        <MenuItem
          onClick={() => reset("match")}
          data-testid="reset-match-timer-button"
        >
          <ReplayIcon fontSize="small" sx={{ mr: 1.5 }} />
          {t("peladas.dashboard.live_state.reset_match_timer")}
        </MenuItem>
        {!isPeladaClosed && (
          <MenuItem
            onClick={() => reset("session")}
            data-testid="reset-session-timer-button"
          >
            <ReplayIcon fontSize="small" sx={{ mr: 1.5 }} />
            {t("peladas.dashboard.live_state.reset_session_timer")}
          </MenuItem>
        )}
      </Menu>
    </PitchPanel>
  );
}
