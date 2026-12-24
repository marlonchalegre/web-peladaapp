import { Box, Button, Container, Typography } from "@mui/material";
import { Link as RouterLink, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../app/providers/AuthContext";
import BrandLogo from "../../../shared/components/BrandLogo";
import { PitchGround } from "../../../shared/components/layout/PitchPanel";
import { heroSolid } from "../../../shared/components/layout/heroButtons";
import DrawDemo from "../components/landing/DrawDemo";
import LandingHeader from "../components/landing/LandingHeader";
import LandingHero from "../components/landing/LandingHero";
import LandingSection from "../components/landing/LandingSection";
import LiveScoreDemo from "../components/landing/LiveScoreDemo";
import ProductView from "../components/landing/ProductView";
import {
  AttendanceView,
  CashView,
  ResultView,
} from "../components/landing/LandingViews";

/** The public page: what the app does, shown with the app's own screens. */
export default function WelcomePage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) return <Navigate to="/home" replace />;

  const section = (id: string) => ({
    id,
    title: t(`welcome.${id}.title`),
    text: t(`welcome.${id}.text`),
  });

  return (
    <Box sx={{ flex: 1, position: "relative" }}>
      <LandingHeader />
      <LandingHero />

      <LandingSection {...section("live")} picture="below">
        <LiveScoreDemo />
      </LandingSection>
      <LandingSection {...section("draw")} picture="below" surface="paper">
        <DrawDemo />
      </LandingSection>
      <LandingSection {...section("attendance")}>
        <ProductView label={t("welcome.alt.attendance")}>
          <AttendanceView />
        </ProductView>
      </LandingSection>
      <LandingSection {...section("result")} surface="paper">
        <ProductView label={t("welcome.alt.result")}>
          <ResultView />
        </ProductView>
      </LandingSection>
      <LandingSection {...section("cash")}>
        <ProductView label={t("welcome.alt.cash")}>
          <CashView />
        </ProductView>
      </LandingSection>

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
        <PitchGround />
        <Container
          sx={{
            position: "relative",
            py: { xs: 12, md: 22 },
            textAlign: "center",
          }}
        >
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: "2.5rem", md: "5.25rem" },
              fontWeight: 900,
              fontStretch: "122%",
              letterSpacing: "-0.04em",
              lineHeight: 0.96,
              textWrap: "balance",
            }}
          >
            {t("welcome.close.title")}
          </Typography>
          <Button
            component={RouterLink}
            to="/register"
            size="large"
            sx={{ ...heroSolid, mt: 5 }}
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
