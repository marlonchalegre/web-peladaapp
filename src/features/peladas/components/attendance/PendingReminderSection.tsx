import { useState } from "react";
import { Alert, Button, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import Section from "../../../../shared/components/layout/Section";
import type { Pelada } from "../../../../shared/api/endpoints";
import type { PlayerWithUser } from "../../hooks/useAttendance";
import {
  buildPendingReminderWhatsAppMessage,
  openWhatsAppShare,
} from "../../utils/exportUtils";

interface PendingReminderSectionProps {
  pelada: Pelada;
  pending: PlayerWithUser[];
  /** Sends the reminder through the group's own WhatsApp connection. */
  onSend?: () => Promise<void>;
}

/** Who has not answered, and one tap to ask them. */
export default function PendingReminderSection({
  pelada,
  pending,
  onSend,
}: PendingReminderSectionProps) {
  const { t } = useTranslation();
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<"success" | "error" | null>(null);

  const share = () => {
    const date = pelada.scheduled_at ? new Date(pelada.scheduled_at) : null;
    const locale = t("common.locale_code", "pt-BR");
    openWhatsAppShare(
      buildPendingReminderWhatsAppMessage(
        pending.map((player) => player.user?.name).filter(Boolean),
        pending.length,
        date?.toLocaleDateString(locale, { weekday: "long" }) ?? "",
        date?.toLocaleDateString(locale, {
          day: "2-digit",
          month: "2-digit",
        }) ?? "",
        (key, options) => (options ? t(key, options) : t(key)),
      ),
    );
  };

  const remind = async () => {
    if (!onSend) {
      share();
      return;
    }
    setSending(true);
    setFeedback(null);
    try {
      await onSend();
      setFeedback("success");
    } catch {
      setFeedback("error");
    } finally {
      setSending(false);
    }
  };

  return (
    <Section title={t("peladas.attendance.reminder.title", "Sem resposta")}>
      <Typography>
        {t("peladas.attendance.reminder.body", {
          count: pending.length,
          defaultValue: "{{count}} pessoas ainda não responderam.",
        })}
      </Typography>
      <Button
        fullWidth
        variant="outlined"
        disabled={sending}
        onClick={remind}
        data-testid="remind-pending-button"
        sx={{ mt: 2 }}
      >
        {sending
          ? t("peladas.attendance.reminder.sending", "Enviando")
          : t("peladas.attendance.reminder.send", "Lembrar no WhatsApp")}
      </Button>
      {feedback && (
        <Alert severity={feedback} sx={{ mt: 1.5 }}>
          {feedback === "success"
            ? t(
                "peladas.attendance.desktop.reminder_sent",
                "Lembrete enviado no grupo do WhatsApp!",
              )
            : t(
                "peladas.attendance.desktop.reminder_send_error",
                "Erro ao enviar lembrete",
              )}
        </Alert>
      )}
    </Section>
  );
}
