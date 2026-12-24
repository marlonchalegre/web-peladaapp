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

  return (
    <Box
      component="nav"
      aria-label={t("navigation.navLabel", "Navegação inferior")}
      sx={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1100,
        display: { xs: "flex", md: "none" },
        bgcolor: "background.paper",
        borderTop: "1px solid",
        borderColor: "divider",
        pb: "env(safe-area-inset-bottom)",
      }}
    >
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
              height: 63,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.25,
              fontSize: "0.75rem",
              fontWeight: isActive ? 700 : 500,
              color: isActive ? "primary.main" : "text.secondary",
              textDecoration: "none",
              "&:focus-visible": { outlineOffset: "-3px" },
            }}
          >
            <Icon sx={{ fontSize: 26 }} />
            {label}
          </Box>
        );
      })}
    </Box>
  );
}
