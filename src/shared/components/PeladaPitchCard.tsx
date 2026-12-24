import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { Pelada } from "../api/endpoints";
import LocationDisplay from "./LocationDisplay";
import PitchPanel from "./layout/PitchPanel";
import SquadSlots from "./SquadSlots";
import { roll } from "../utils/motion";

interface PeladaPitchCardProps {
  pelada: Pelada;
  title: ReactNode;
  status: ReactNode;
  /** The actions under the slot count. */
  children?: ReactNode;
  locationTestId?: string;
  "data-testid"?: string;
}

/** The next game on its piece of pitch: when, where and how full the list is. */
export default function PeladaPitchCard({
  pelada,
  title,
  status,
  children,
  locationTestId,
  "data-testid": testId,
}: PeladaPitchCardProps) {
  const { t } = useTranslation();
  const locale = t("common.locale_code", "pt-BR");
  const date = pelada.scheduled_at ? new Date(pelada.scheduled_at) : null;
  const confirmedCount = pelada.confirmed_count ?? 0;
  const maxPlayers = pelada.max_players ?? null;

  return (
    <PitchPanel data-testid={testId}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: 2,
          mb: { xs: 2.5, md: 4 },
        }}
      >
        <Typography noWrap sx={{ fontWeight: 700, minWidth: 0 }}>
          {title}
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: "hero.textMuted", flexShrink: 0, lineHeight: 1.7 }}
        >
          {status}
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "flex-end",
          gap: 1.75,
          mb: { xs: 2.5, md: 3 },
        }}
      >
        <Typography
          component="span"
          sx={{
            fontSize: { xs: "8rem", md: "12rem" },
            lineHeight: 0.74,
            fontWeight: 900,
            fontStretch: "62%",
            letterSpacing: "-0.03em",
            animation: roll(60),
          }}
        >
          {date ? date.getDate() : "--"}
        </Typography>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: { xs: "1.25rem", md: "1.75rem" },
              fontWeight: 800,
              fontStretch: "108%",
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
              "&::first-letter": { textTransform: "uppercase" },
            }}
          >
            {date
              ? `${date.toLocaleDateString(locale, { weekday: "long" })}, ${date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}`
              : t("common.date.tbd", "A definir")}
          </Typography>
          {pelada.location ? (
            <LocationDisplay
              location={pelada.location}
              textSx={{
                color: "hero.textMuted",
                textDecoration: "underline",
                textUnderlineOffset: "3px",
              }}
              dataTestId={locationTestId}
            />
          ) : (
            <Typography variant="body2" sx={{ color: "hero.textMuted" }}>
              {date?.toLocaleDateString(locale, { month: "long" })}
            </Typography>
          )}
        </Box>
      </Box>

      <Box sx={{ maxWidth: { md: 460 } }}>
        <Typography
          variant="body2"
          sx={{ mb: 1, fontSize: "1rem", fontVariantNumeric: "tabular-nums" }}
        >
          <strong>{confirmedCount}</strong>{" "}
          <Box component="span" sx={{ color: "hero.textMuted" }}>
            {maxPlayers
              ? `${t("home.carousel.of_slots", "de")} ${maxPlayers} ${t("home.carousel.on_list", "na lista")}`
              : t("home.carousel.on_list", "na lista")}
          </Box>
        </Typography>
        {maxPlayers && <SquadSlots taken={confirmedCount} total={maxPlayers} />}

        {children}
      </Box>
    </PitchPanel>
  );
}
