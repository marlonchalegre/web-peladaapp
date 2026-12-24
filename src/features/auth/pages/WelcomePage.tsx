import { Box, Button, Container, Typography } from "@mui/material";
import { Link as RouterLink, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../app/providers/AuthContext";
import BrandLogo from "../../../shared/components/BrandLogo";
import PitchLines from "../../../shared/components/PitchLines";
import {
  heroGhost,
  heroSolid,
} from "../../../shared/components/layout/heroButtons";
import LandingSection from "../components/landing/LandingSection";
import ProductView from "../components/landing/ProductView";
import {
  AttendanceView,
  CashView,
  LiveMatchView,
  ResultView,
  TeamsView,
} from "../components/landing/LandingViews";

const SECTIONS = [
  { id: "attendance", View: AttendanceView },
  { id: "teams", View: TeamsView },
  { id: "result", View: ResultView },
  { id: "cash", View: CashView },
] as const;

const displaySx = {
  fontWeight: 800,
  fontStretch: "116%",
  letterSpacing: "-0.03em",
  lineHeight: 1.05,
  textWrap: "balance",
} as const;

/** The public page: what the app does, shown with the app's own screens. */
export default function WelcomePage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) return <Navigate to="/home" replace />;

  return (
    <Box sx={{ flex: 1 }}>
      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 1100,
          bgcolor: "background.default",
          borderBottom: "1px solid",
          borderColor: "divider",
          pt: "env(safe-area-inset-top)",
        }}
      >
        <Container
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            height: 64,
          }}
        >
          <BrandLogo to="/" />
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button component={RouterLink} to="/login" color="inherit">
              {t("welcome.cta.login")}
            </Button>
            <Button
              component={RouterLink}
              to="/register"
              variant="contained"
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            >
              {t("welcome.cta.register")}
            </Button>
          </Box>
        </Container>
      </Box>

      <Box
        component="section"
        data-surface="pitch"
        sx={{
          position: "relative",
          overflow: "hidden",
          bgcolor: "hero.bg",
          color: "hero.text",
        }}
      >
        <PitchLines />
        <Container
          sx={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0,1fr)",
              md: "minmax(0,5fr) minmax(0,7fr)",
            },
            alignItems: "center",
            gap: { xs: 5, md: 7 },
            minHeight: { md: "min(calc(100vh - 65px), 780px)" },
            py: { xs: 5, md: 8 },
          }}
        >
          <Box>
            <Typography
              component="h1"
              sx={{
                ...displaySx,
                fontSize: { xs: "2.375rem", sm: "3rem", lg: "3.5rem" },
              }}
            >
              {t("welcome.title")}
            </Typography>
            <Typography
              sx={{
                mt: 2.5,
                maxWidth: 480,
                fontSize: { xs: "1.0625rem", md: "1.1875rem" },
                color: "hero.textMuted",
              }}
            >
              {t("welcome.subtitle")}
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: 1.5,
                mt: 4,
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
              <Button href="#attendance" size="large" sx={heroGhost}>
                {t("welcome.cta.tour")}
              </Button>
            </Box>
          </Box>
          <ProductView label={t("welcome.alt.live")}>
            <LiveMatchView />
          </ProductView>
        </Container>
      </Box>

      {SECTIONS.map(({ id, View }, index) => (
        <LandingSection
          key={id}
          id={id}
          title={t(`welcome.${id}.title`)}
          text={t(`welcome.${id}.text`)}
          reversed={index % 2 === 1}
          surface={index % 2 === 1 ? "paper" : "ground"}
        >
          <ProductView label={t(`welcome.alt.${id}`)}>
            <View />
          </ProductView>
        </LandingSection>
      ))}

      <Box
        component="section"
        data-surface="pitch"
        sx={{
          position: "relative",
          overflow: "hidden",
          bgcolor: "hero.bg",
          color: "hero.text",
        }}
      >
        <PitchLines />
        <Container
          sx={{
            position: "relative",
            py: { xs: 9, md: 16 },
            textAlign: "center",
          }}
        >
          <Typography
            component="h2"
            sx={{
              ...displaySx,
              fontSize: { xs: "1.75rem", md: "2.5rem" },
              maxWidth: 820,
              mx: "auto",
            }}
          >
            {t("welcome.close.title")}
          </Typography>
          <Button
            component={RouterLink}
            to="/register"
            size="large"
            sx={{ ...heroSolid, mt: 4, width: { xs: "100%", sm: "auto" } }}
          >
            {t("welcome.cta.register")}
          </Button>
        </Container>
      </Box>

      <Container
        component="footer"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          py: 2.5,
        }}
      >
        <BrandLogo to="/" size={28} />
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {new Date().getFullYear()}
        </Typography>
      </Container>
    </Box>
  );
}
