import { useState } from "react";
import { Box, Button, Container, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ScoreFigure from "../../../../shared/components/ScoreFigure";
import {
  heroGhost,
  heroSolid,
} from "../../../../shared/components/layout/heroButtons";
import LivePitch from "../../../../shared/scene/LivePitch";
import { rise } from "../../../../shared/utils/motion";
import { TEAMS } from "./samples";

/** The first screen: a night match being played, and the board that counts it. */
export default function LandingHero() {
  const { t } = useTranslation();
  const [score, setScore] = useState({ home: 0, away: 0 });

  return (
    <Box
      component="section"
      data-surface="pitch"
      sx={{
        position: "relative",
        overflow: "hidden",
        height: { xs: "max(100svh, 660px)", md: "max(100svh, 680px)" },
        maxHeight: { xs: 940, md: 1080 },
        bgcolor: "pitch.dark",
        color: "hero.text",
      }}
    >
      <LivePitch
        far={0.58}
        farTall={0.61}
        near={1.06}
        onScore={(next) => setScore(next)}
      />
      <Container
        sx={{
          position: "relative",
          pt: { xs: "92px", md: "clamp(96px, 13svh, 132px)" },
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <Typography
          component="h1"
          sx={{
            maxWidth: 1040,
            fontSize: {
              xs: "clamp(2.375rem, 11.4vw, 3.5rem)",
              md: "clamp(3.5rem, min(6.4vw, 10.5svh), 6rem)",
            },
            fontWeight: 900,
            fontStretch: "122%",
            letterSpacing: "-0.04em",
            lineHeight: 0.93,
            textWrap: "balance",
            animation: rise(),
          }}
        >
          {t("welcome.title")}
        </Typography>
        <Typography
          sx={{
            mt: 2.5,
            maxWidth: 560,
            fontSize: { xs: "1rem", md: "1.1875rem" },
            color: "hero.textMuted",
            animation: rise(90),
          }}
        >
          {t("welcome.subtitle")}
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 1.25,
            mt: 3,
            animation: rise(180),
          }}
        >
          <Button
            component={RouterLink}
            to="/register"
            size="large"
            data-analytics-id="welcome-register"
            sx={heroSolid}
          >
            {t("welcome.cta.register")}
          </Button>
          <Button
            href="#live"
            size="large"
            sx={{
              ...heroGhost,
              backdropFilter: "blur(10px)",
              display: { xs: "none", sm: "inline-flex" },
            }}
          >
            {t("welcome.cta.tour")}
          </Button>
        </Box>
      </Container>

      <Box
        role="img"
        aria-label={t("welcome.alt.live")}
        sx={{
          position: "absolute",
          left: { xs: 12, md: 24 },
          bottom: { xs: 12, md: 24 },
          display: "flex",
          alignItems: "center",
          gap: { xs: 1.25, md: 1.75 },
          px: { xs: 1.75, md: 2.5 },
          height: { xs: 56, md: 72 },
          borderRadius: "999px",
          bgcolor: "hero.scrim",
          backdropFilter: "blur(14px)",
          fontWeight: 700,
          fontSize: { xs: "0.875rem", md: "1.0625rem" },
          animation: rise(320),
        }}
      >
        <Box
          sx={{
            width: 12,
            height: 12,
            borderRadius: "4px",
            bgcolor: "scene.home",
          }}
        />
        {TEAMS[0].name}
        <ScoreFigure
          value={score.home}
          sx={{ fontSize: { xs: "2.25rem", md: "3.25rem" } }}
        />
        <Box component="span" sx={{ color: "hero.textMuted" }}>
          ×
        </Box>
        <ScoreFigure
          value={score.away}
          sx={{ fontSize: { xs: "2.25rem", md: "3.25rem" } }}
        />
        {TEAMS[1].name}
        <Box
          sx={{
            width: 12,
            height: 12,
            borderRadius: "4px",
            bgcolor: "scene.away",
          }}
        />
      </Box>
    </Box>
  );
}
