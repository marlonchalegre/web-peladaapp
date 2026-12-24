import { Box } from "@mui/material";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import BrandLogo from "./BrandLogo";
import UserMenu from "./UserMenu";
import { getMainSection } from "../utils/mainSection";

interface AppHeaderProps {
  /** Phones only show the brand bar on top-level screens. */
  showOnMobile?: boolean;
}

export default function AppHeader({ showOnMobile = false }: AppHeaderProps) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const section = getMainSection(pathname);

  const links = [
    { key: "home", to: "/home", label: t("navigation.home", "Início") },
    { key: "groups", to: "/groups", label: t("navigation.groups", "Grupos") },
    {
      key: "profile",
      to: "/profile",
      label: t("navigation.profile", "Perfil"),
    },
  ];

  return (
    <Box
      component="header"
      sx={{
        display: { xs: showOnMobile ? "block" : "none", md: "block" },
        position: { md: "sticky" },
        top: 0,
        zIndex: 1100,
        bgcolor: { xs: "background.default", md: "background.glass" },
        backdropFilter: { md: "blur(18px) saturate(1.6)" },
        pt: "env(safe-area-inset-top)",
      }}
    >
      <Box
        sx={{
          maxWidth: 1184,
          mx: "auto",
          px: { xs: 2, md: 4 },
          height: { xs: 60, md: 64 },
          display: "flex",
          alignItems: "center",
          gap: 3,
        }}
      >
        <BrandLogo />
        <Box
          component="nav"
          aria-label={t("navigation.main_label", "Navegação principal")}
          sx={{
            display: { xs: "none", md: "flex" },
            alignSelf: "stretch",
            flex: 1,
          }}
        >
          {links.map((link) => {
            const isActive = link.key === section;
            return (
              <Box
                key={link.key}
                component={RouterLink}
                to={link.to}
                aria-current={isActive ? "page" : undefined}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  px: 1.75,
                  fontSize: "0.9375rem",
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? "text.primary" : "text.secondary",
                  textDecoration: "none",
                  alignSelf: "center",
                  height: 44,
                  borderRadius: "999px",
                  bgcolor: isActive ? "action.selected" : "transparent",
                  transition: "color .15s ease, background-color .15s ease",
                  "&:hover": { color: "text.primary" },
                  "&:focus-visible": { outlineOffset: "-3px" },
                }}
              >
                {link.label}
              </Box>
            );
          })}
        </Box>
        <Box sx={{ ml: "auto" }}>
          <UserMenu />
        </Box>
      </Box>
    </Box>
  );
}
