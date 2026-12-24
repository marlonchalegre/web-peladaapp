import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import type { MatchEvent } from "../../../shared/api/endpoints";
import {
  buildYoutubeWatchUrl,
  formatMs,
  parseTimestampToMs,
} from "../../../shared/utils/timeUtils";

interface YoutubeVideoSyncDialogProps {
  open: boolean;
  onClose: () => void;
  initialVideoId?: string | null;
  initialOffsetMs?: number | null;
  events: MatchEvent[];
  getPlayerName: (playerId: string) => string;
  onSave: (videoUrlOrId: string | null, offsetMs: number) => Promise<void>;
}

/** Parses "mm:ss" or "hh:mm:ss" into milliseconds, or null if invalid. */
export default function YoutubeVideoSyncDialog({
  open,
  onClose,
  initialVideoId,
  initialOffsetMs,
  events,
  getPlayerName,
  onSave,
}: YoutubeVideoSyncDialogProps) {
  const { t } = useTranslation();
  const sortedEvents = useMemo(
    () =>
      [...events]
        .filter((e) => e.id && e.session_time_ms != null)
        .sort((a, b) => (a.session_time_ms ?? 0) - (b.session_time_ms ?? 0)),
    [events],
  );

  const [videoInput, setVideoInput] = useState(() =>
    initialVideoId ? buildYoutubeWatchUrl(initialVideoId) : "",
  );
  const [offsetSeconds, setOffsetSeconds] = useState(() =>
    String(Math.round((initialOffsetMs ?? 0) / 1000)),
  );
  const [selectedEventId, setSelectedEventId] = useState(
    () => sortedEvents[0]?.id ?? "",
  );
  const [eventVideoTime, setEventVideoTime] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCalibrate = () => {
    const ev = sortedEvents.find((e) => e.id === selectedEventId);
    const videoMs = parseTimestampToMs(eventVideoTime);
    if (!ev || videoMs === null) {
      setError(
        t(
          "peladas.timeline.youtube.invalid_timestamp",
          "Informe um tempo válido no formato mm:ss (ex: 12:30).",
        ),
      );
      return;
    }
    setError(null);
    const newOffsetMs = videoMs - (ev.session_time_ms ?? 0);
    setOffsetSeconds(String(Math.round(newOffsetMs / 1000)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = videoInput.trim();
    const parsedOffsetSec = Number(offsetSeconds) || 0;
    setSaving(true);
    try {
      await onSave(
        trimmed === "" ? null : trimmed,
        Math.round(parsedOffsetSec * 1000),
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t(
              "peladas.timeline.youtube.save_error",
              "Erro ao salvar vídeo do YouTube.",
            ),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle>
          {t(
            "peladas.timeline.youtube.dialog_title",
            "Vincular e Sincronizar Vídeo",
          )}
        </DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2.5, pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            fullWidth
            label={t(
              "peladas.timeline.youtube.video_url_label",
              "URL ou ID do Vídeo no YouTube",
            )}
            placeholder="https://www.youtube.com/watch?v=..."
            value={videoInput}
            onChange={(e) => setVideoInput(e.target.value)}
            helperText={t(
              "peladas.timeline.youtube.video_url_help",
              "Deixe em branco para remover o vínculo.",
            )}
            slotProps={{
              htmlInput: { "data-testid": "youtube-video-url-input" },
            }}
          />

          <TextField
            fullWidth
            type="number"
            label={t(
              "peladas.timeline.youtube.offset_seconds_label",
              "Deslocamento do vídeo (segundos)",
            )}
            value={offsetSeconds}
            onChange={(e) => setOffsetSeconds(e.target.value)}
            helperText={t(
              "peladas.timeline.youtube.offset_seconds_help",
              "Positivo se o vídeo começou antes do cronômetro da pelada; negativo se começou depois.",
            )}
            slotProps={{
              htmlInput: { "data-testid": "youtube-offset-seconds-input" },
            }}
          />

          {sortedEvents.length > 0 && (
            <>
              <Divider />
              <Box sx={{ display: "grid", gap: 1.5 }}>
                <Typography variant="subtitle2">
                  {t(
                    "peladas.timeline.youtube.calibrate_title",
                    "Calibração Rápida por Evento",
                  )}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t(
                    "peladas.timeline.youtube.calibrate_desc",
                    "Escolha um evento da súmula e informe em que minuto do vídeo ele aparece para sincronizar todos os outros.",
                  )}
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label={t("peladas.timeline.youtube.select_event", "Evento")}
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                >
                  {sortedEvents.map((ev) => (
                    <MenuItem key={ev.id} value={ev.id}>
                      {`${formatMs(ev.session_time_ms ?? 0)} — ${t(`common.${ev.event_type}`, ev.event_type)}: ${getPlayerName(ev.player_id)}`}
                    </MenuItem>
                  ))}
                </TextField>
                <Box
                  sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}
                >
                  <TextField
                    size="small"
                    label={t(
                      "peladas.timeline.youtube.video_timestamp",
                      "Tempo no vídeo (mm:ss)",
                    )}
                    placeholder="12:30"
                    value={eventVideoTime}
                    onChange={(e) => setEventVideoTime(e.target.value)}
                    sx={{ flex: 1 }}
                    slotProps={{
                      htmlInput: {
                        "data-testid": "youtube-calibrate-time-input",
                      },
                    }}
                  />
                  <Button
                    variant="outlined"
                    onClick={handleCalibrate}
                    data-testid="youtube-calibrate-btn"
                  >
                    {t(
                      "peladas.timeline.youtube.apply_calibration",
                      "Calcular",
                    )}
                  </Button>
                </Box>
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>
            {t("common.actions.cancel", "Cancelar")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
            data-testid="youtube-sync-save-btn"
          >
            {saving
              ? t("common.actions.saving", "Salvando...")
              : t("common.actions.save", "Salvar")}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
