import { Box, IconButton, Typography } from "@mui/material";
import PauseIcon from "@mui/icons-material/Pause";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ReplayIcon from "@mui/icons-material/Replay";
import { useTranslation } from "react-i18next";
import type { Pelada } from "../../../../shared/api/endpoints";
import { usePeladaTimer } from "../../hooks/usePeladaTimer";

interface SessionClockProps {
  pelada: Pelada;
  isAdmin: boolean;
  onStart: () => Promise<void>;
  onPause: () => Promise<void>;
  onReset: () => void;
}

/** Total time of the pelada, separate from the clock of each match. */
export default function SessionClock({
  pelada,
  isAdmin,
  onStart,
  onPause,
  onReset,
}: SessionClockProps) {
  const { t } = useTranslation();
  const timer = usePeladaTimer(
    pelada.timer_started_at,
    pelada.timer_accumulated_ms,
    pelada.timer_status,
    false,
    onStart,
    onPause,
  );
  const running = timer.status === "running";

  return (
    <Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
      <Box sx={{ textAlign: "right", mr: 0.5 }}>
        <Typography
          component="span"
          sx={{
            display: "block",
            fontSize: "0.75rem",
            lineHeight: 1.2,
            color: "text.secondary",
          }}
        >
          {t("peladas.matches.session_label", "Sessão")}
        </Typography>
        <Typography
          component="span"
          data-testid="global-timer-text"
          sx={{
            display: "block",
            fontWeight: 700,
            fontSize: "0.9375rem",
            lineHeight: 1.2,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {timer.formattedTime}
        </Typography>
      </Box>
      {isAdmin && (
        <>
          <IconButton
            onClick={running ? timer.pause : timer.start}
            data-testid={
              running
                ? "pause-global-timer-button"
                : "start-global-timer-button"
            }
            aria-label={
              running
                ? t("peladas.matches.session_pause", "Pausar sessão")
                : t("peladas.matches.session_start", "Iniciar sessão")
            }
          >
            {running ? <PauseIcon /> : <PlayArrowIcon />}
          </IconButton>
          <IconButton
            onClick={onReset}
            data-testid="reset-global-timer-button"
            aria-label={t("peladas.dashboard.live_state.reset_session_timer")}
            sx={{ display: { xs: "none", md: "inline-flex" } }}
          >
            <ReplayIcon />
          </IconButton>
        </>
      )}
    </Box>
  );
}
