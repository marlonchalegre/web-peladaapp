import { Box } from "@mui/material";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import { getMainSection } from "../utils/mainSection";

export default function BottomNav() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const section = getMainSection(pathname);

  const items = [
    {
      key: "home",
      to: "/home",
      label: t("navigation.home_short", "Início"),
      Icon: HomeRoundedIcon,
    },
    {
      key: "groups",
      to: "/groups",
      label: t("navigation.groups_short", "Grupos"),
      Icon: GroupsRoundedIcon,
    },
    {
      key: "profile",
      to: "/profile",
      label: t("navigation.profile_short", "Perfil"),
      Icon: PersonRoundedIcon,
    },
  ];

  const current = items.findIndex(({ key }) => key === section);

  return (
    <Box
      component="nav"
      aria-label={t("navigation.navLabel", "Navegação inferior")}
      sx={{
        position: "fixed",
        bottom: "calc(12px + env(safe-area-inset-bottom))",
        left: 12,
        right: 12,
        zIndex: 1100,
        display: { xs: "flex", md: "none" },
        maxWidth: 440,
        mx: "auto",
        p: "5px",
        borderRadius: "999px",
        bgcolor: "background.glass",
        backdropFilter: "blur(18px) saturate(1.6)",
        boxShadow: "var(--shadow-float)",
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          top: 5,
          bottom: 5,
          left: 5,
          width: `calc((100% - 10px) / ${items.length})`,
          borderRadius: "999px",
          bgcolor: "primary.light",
          opacity: current < 0 ? 0 : 1,
          transform: `translateX(${Math.max(0, current) * 100}%)`,
          transition:
            "transform .5s cubic-bezier(0.34, 1.4, 0.64, 1), opacity .2s ease",
        }}
      />
      {items.map(({ key, to, label, Icon }) => {
        const isActive = key === section;
        return (
          <Box
            key={key}
            component={RouterLink}
            to={to}
            data-testid={`bottom-nav-${key}`}
            aria-current={isActive ? "page" : undefined}
            sx={{
              flex: 1,
              position: "relative",
              height: 54,
              borderRadius: "999px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 0,
              fontSize: "0.75rem",
              fontWeight: isActive ? 700 : 500,
              color: isActive ? "primary.dark" : "text.secondary",
              transition: "color .2s ease",
              textDecoration: "none",
              "&:focus-visible": { outlineOffset: "-3px" },
            }}
          >
            <Icon
              sx={{
                fontSize: 25,
                transition: "transform .4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                transform: isActive ? "translateY(-1px) scale(1.08)" : "none",
              }}
            />
            {label}
          </Box>
        );
      })}
    </Box>
  );
}
