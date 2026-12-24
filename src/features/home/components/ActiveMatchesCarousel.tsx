import { useMemo, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Typography,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { Pelada, AttendanceStatus } from "../../../shared/api/endpoints";
import {
  heroGhost,
  heroSolid,
} from "../../../shared/components/layout/heroButtons";
import PeladaPitchCard from "../../../shared/components/PeladaPitchCard";

interface ActiveMatchesCarouselProps {
  peladas: Pelada[];
  onUpdateAttendance: (
    peladaId: string,
    status: AttendanceStatus,
  ) => Promise<void>;
}

/** What is happening now comes first, then what is next, then what is over. */
const STATUS_ORDER = ["running", "attendance", "open", "voting"];

export default function ActiveMatchesCarousel({
  peladas,
  onUpdateAttendance,
}: ActiveMatchesCarouselProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  // One in-flight answer at a time: it both drives the spinner and stands in
  // for the pelada's status until the parent's refetch makes it authoritative.
  const [pending, setPending] = useState<{
    peladaId: string;
    status: AttendanceStatus;
  } | null>(null);

  const activePeladas = useMemo(
    () =>
      peladas
        .filter((pelada) => STATUS_ORDER.includes(pelada.status ?? ""))
        .sort(
          (a, b) =>
            STATUS_ORDER.indexOf(a.status ?? "") -
              STATUS_ORDER.indexOf(b.status ?? "") ||
            (a.scheduled_at ?? "").localeCompare(b.scheduled_at ?? ""),
        ),
    [peladas],
  );

  // The list can shrink under the current index between renders.
  const lastIndex = activePeladas.length - 1;
  const safeIndex = Math.max(0, Math.min(activeIndex, lastIndex));
  const pelada = activePeladas[safeIndex];

  if (!pelada) return null;

  const step = (delta: number) =>
    setActiveIndex((prev) => {
      const count = activePeladas.length;
      return (Math.min(prev, lastIndex) + delta + count) % count;
    });

  const attendance =
    pending?.peladaId === pelada.id
      ? pending.status
      : pelada.user_attendance_status;
  const isConfirmed = attendance === "confirmed" || attendance === "waitlist";
  const isDeclined = attendance === "declined";

  const answer = async (status: AttendanceStatus) => {
    const peladaId = pelada.id;
    setPending({ peladaId, status });
    try {
      await onUpdateAttendance(peladaId, status);
    } catch (err) {
      console.error("Failed to update attendance", err);
    } finally {
      // The parent has refetched by now, so its prop is the fresher of the two
      // — including a status the server chose itself, such as a confirmation
      // into a full pelada landing on the waitlist.
      setPending(null);
    }
  };

  const action = {
    voting: {
      link: `/peladas/${pelada.id}/voting`,
      text: t("home.carousel.actions.vote", "Votar nos destaques"),
    },
    running: {
      link: `/peladas/${pelada.id}/matches`,
      text: t("home.carousel.actions.running", "Acompanhar partida"),
    },
    open: {
      link: `/peladas/${pelada.id}`,
      text: t("home.carousel.actions.view", "Ver times"),
    },
  }[pelada.status as "voting" | "running" | "open"];

  const statusText =
    pelada.status !== "attendance"
      ? t(`home.carousel.status.${pelada.status}`)
      : attendance === "waitlist"
        ? t("home.carousel.status.waitlist", "Você está na fila de espera")
        : isConfirmed
          ? t("home.carousel.status.confirmed", "Você está na lista")
          : isDeclined
            ? t("home.carousel.status.declined", "Você avisou que não vai")
            : t("home.carousel.status.attendance", "Falta sua resposta");

  return (
    <Box component="section" data-testid="active-matches-carousel">
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          minHeight: 44,
          mb: 0.5,
        }}
      >
        <Typography variant="h3" component="h2">
          {t("home.carousel.section_title", "Sua semana")}
        </Typography>
        {activePeladas.length > 1 && (
          <Box sx={{ display: "flex", alignItems: "center", mr: -1 }}>
            <IconButton
              onClick={() => step(-1)}
              data-testid="carousel-prev-btn"
              aria-label={t("home.carousel.previous", "Jogo anterior")}
            >
              <ChevronLeftIcon />
            </IconButton>
            <Typography
              data-testid="carousel-pagination-indicator"
              aria-live="polite"
              variant="body2"
              sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
            >
              {`${safeIndex + 1} ${t("common.of", "de")} ${activePeladas.length}`}
            </Typography>
            <IconButton
              onClick={() => step(1)}
              data-testid="carousel-next-btn"
              aria-label={t("home.carousel.next", "Próximo jogo")}
            >
              <ChevronRightIcon />
            </IconButton>
          </Box>
        )}
      </Box>

      <PeladaPitchCard
        pelada={pelada}
        title={pelada.organization_name || t("common.pelada", "Pelada")}
        status={statusText}
        locationTestId="carousel-pelada-location"
      >
        <Box sx={{ display: "flex", gap: 1, mt: 2.5 }}>
          {pelada.status === "attendance" ? (
            <>
              <Button
                color="success"
                variant={isConfirmed ? "contained" : "outlined"}
                fullWidth
                size="large"
                disabled={Boolean(pending)}
                onClick={() => answer("confirmed")}
                data-testid="carousel-attendance-confirm-btn"
                aria-pressed={isConfirmed}
                startIcon={
                  pending?.status === "confirmed" ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : isConfirmed ? (
                    <CheckIcon />
                  ) : null
                }
                sx={isDeclined ? heroGhost : heroSolid}
              >
                {isConfirmed
                  ? t("home.carousel.presence_confirmed", "Confirmado")
                  : t("home.carousel.actions.confirm_presence", "Vou jogar")}
              </Button>
              <Button
                color="error"
                variant={isDeclined ? "contained" : "outlined"}
                fullWidth
                size="large"
                disabled={Boolean(pending)}
                onClick={() => answer("declined")}
                data-testid="carousel-attendance-cancel-btn"
                aria-pressed={isDeclined}
                sx={isDeclined ? heroSolid : heroGhost}
              >
                {isDeclined
                  ? t("home.carousel.presence_declined", "Não vou")
                  : t("home.carousel.actions.cancel_presence", "Não vou")}
              </Button>
            </>
          ) : (
            action && (
              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={() => navigate(action.link)}
                data-testid="carousel-action-btn"
                sx={heroSolid}
              >
                {action.text}
              </Button>
            )
          )}
        </Box>
        {pelada.status === "attendance" && (
          <Button
            onClick={() => navigate(`/peladas/${pelada.id}/attendance`)}
            data-testid="carousel-view-attendance-btn"
            sx={{
              color: "hero.text",
              mt: 1,
              ml: -2.25,
              mb: -1,
              "&:hover": { bgcolor: "hero.control" },
            }}
            endIcon={<ChevronRightIcon />}
          >
            {t("home.carousel.actions.view_list", "Ver lista de presença")}
          </Button>
        )}
      </PeladaPitchCard>
    </Box>
  );
}
