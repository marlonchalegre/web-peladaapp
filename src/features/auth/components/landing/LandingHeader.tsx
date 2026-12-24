import { useEffect, useRef, useState } from "react";
import { Box, Button, Container } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import BrandLogo from "../../../../shared/components/BrandLogo";
import { heroGhost } from "../../../../shared/components/layout/heroButtons";

/** Clear over the night match, glass once the page scrolls past the top. */
export default function LandingHeader() {
  const { t } = useTranslation();
  const topRef = useRef<HTMLDivElement>(null);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const top = topRef.current;
    if (!top || typeof IntersectionObserver === "undefined") return;
    const sight = new IntersectionObserver(([entry]) =>
      setAtTop(entry.isIntersecting),
    );
    sight.observe(top);
    return () => sight.disconnect();
  }, []);

  return (
    <>
      <Box
        ref={topRef}
        aria-hidden="true"
        sx={{ position: "absolute", top: 0, height: 24, width: 1 }}
      />
      <Box
        component="header"
        data-surface={atTop ? "pitch" : undefined}
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
          pt: "env(safe-area-inset-top)",
          color: atTop ? "hero.text" : "text.primary",
          bgcolor: atTop ? "transparent" : "background.glass",
          backdropFilter: atTop ? "none" : "blur(18px) saturate(1.6)",
          transition: "background-color .25s ease, color .25s ease",
        }}
      >
        <Container
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            height: 68,
          }}
        >
          <BrandLogo to="/" color="inherit" />
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button component={RouterLink} to="/login" color="inherit">
              {t("welcome.cta.login")}
            </Button>
            <Button
              component={RouterLink}
              to="/register"
              variant="contained"
              sx={{
                display: { xs: "none", sm: "inline-flex" },
                ...(atTop ? heroGhost : {}),
              }}
            >
              {t("welcome.cta.register")}
            </Button>
          </Box>
        </Container>
      </Box>
    </>
  );
}
