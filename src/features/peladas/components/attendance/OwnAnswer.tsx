import { Box, Button, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import { useTranslation } from "react-i18next";
import type { AttendanceStatus } from "../../../../shared/api/endpoints";
import {
  heroGhost,
  heroSolid,
} from "../../../../shared/components/layout/heroButtons";

interface OwnAnswerProps {
  status?: AttendanceStatus;
  disabled: boolean;
  onAnswer: (status: AttendanceStatus) => void;
}

/** The player's own answer: always visible, always possible to change. */
export default function OwnAnswer({
  status,
  disabled,
  onAnswer,
}: OwnAnswerProps) {
  const { t } = useTranslation();
  const answered = status && status !== "pending" ? status : null;
  const message = {
    confirmed: t(
      "peladas.attendance.own.confirmed",
      "Você está confirmado(a).",
    ),
    waitlist: t(
      "peladas.attendance.own.waitlist",
      "Você está na lista de espera. O organizador libera a vaga.",
    ),
    declined: t("peladas.attendance.own.declined", "Você não vai desta vez."),
    none: t("peladas.attendance.own.question", "Você vai jogar?"),
  }[answered ?? "none"];

  const options = [
    {
      value: "confirmed" as const,
      label: t("peladas.attendance.own.yes", "Vou jogar"),
      testId: "attendance-confirm-button",
    },
    {
      value: "declined" as const,
      label: t("peladas.attendance.own.no", "Não vou"),
      testId: "attendance-decline-button",
    },
    {
      value: "waitlist" as const,
      label: t("peladas.attendance.own.queue", "Lista de espera"),
      testId: "attendance-waitlist-button",
    },
  ];
  const highlighted = answered ?? "confirmed";

  return (
    <Box sx={{ mt: 2.5 }}>
      <Typography sx={{ fontWeight: 700, mb: 1.25 }} role="status">
        {message}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, auto)" },
          justifyContent: { sm: "start" },
          gap: 1,
        }}
      >
        {options.map((option) => (
          <Button
            key={option.value}
            variant="contained"
            size="large"
            disabled={disabled}
            aria-pressed={answered === option.value}
            startIcon={answered === option.value ? <CheckIcon /> : undefined}
            onClick={() => {
              if (answered !== option.value) onAnswer(option.value);
            }}
            data-testid={option.testId}
            sx={{
              ...(highlighted === option.value ? heroSolid : heroGhost),
              ...(option.value === "waitlist" && {
                gridColumn: { xs: "1 / -1", sm: "auto" },
              }),
            }}
          >
            {option.label}
          </Button>
        ))}
      </Box>
    </Box>
  );
}
