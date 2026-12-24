import { useState } from "react";
import {
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import TranslateIcon from "@mui/icons-material/Translate";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import DownloadIcon from "@mui/icons-material/Download";
import LogoutIcon from "@mui/icons-material/Logout";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../app/providers/AuthContext";
import { useAppTheme } from "../../app/providers/ThemeContext";
import { usePWA } from "../../app/providers/PWAContext";
import { getClientVersion } from "../../lib/version";
import { useLogout } from "../hooks/useLogout";
import { getInitials } from "../utils/initials";
import { SecureAvatar } from "./SecureAvatar";

/** Everything about the account in one place, on every screen size. */
export default function UserMenu() {
  const { user } = useAuth();
  const { mode, toggleTheme } = useAppTheme();
  const { isInstallable, installApp } = usePWA();
  const { t, i18n } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const logout = useLogout();

  const close = () => setAnchor(null);
  const isPortuguese = i18n.language?.startsWith("pt");

  return (
    <>
      <IconButton
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-haspopup="true"
        aria-expanded={Boolean(anchor)}
        aria-label={t("navigation.userMenu", "Menu do usuário")}
        data-testid="user-settings-button"
        sx={{ p: 0.25, borderRadius: "50%", mr: -0.5 }}
      >
        <SecureAvatar
          userId={user?.id}
          filename={user?.avatar_filename}
          fallbackText={getInitials(user?.name, "U")}
          sx={{
            width: 36,
            height: 36,
            bgcolor: "primary.main",
            color: "primary.contrastText",
            fontSize: "0.8125rem",
          }}
        />
      </IconButton>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { mt: 0.5, minWidth: 248 } } }}
      >
        <Box sx={{ px: 2, pt: 1, pb: 1.5 }}>
          <Typography noWrap sx={{ fontWeight: 700 }}>
            {user?.name}
          </Typography>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {t("app.version", { version: getClientVersion() })}
          </Typography>
        </Box>
        <Divider sx={{ mb: 1 }} />
        <MenuItem
          component={RouterLink}
          to="/profile"
          onClick={close}
          data-testid="profile-menu-item"
        >
          <ListItemIcon>
            <PersonOutlineIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t("navigation.profile", "Perfil")}</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            toggleTheme();
            close();
          }}
          data-testid="toggle-theme-menu-item"
        >
          <ListItemIcon>
            {mode === "dark" ? (
              <LightModeOutlinedIcon fontSize="small" />
            ) : (
              <DarkModeOutlinedIcon fontSize="small" />
            )}
          </ListItemIcon>
          <ListItemText>
            {mode === "dark"
              ? t("common.theme.light", "Modo claro")
              : t("common.theme.dark", "Modo escuro")}
          </ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            i18n.changeLanguage(isPortuguese ? "en" : "pt-BR");
            close();
          }}
          data-testid="toggle-language-menu-item"
        >
          <ListItemIcon>
            <TranslateIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText lang={isPortuguese ? "en" : "pt-BR"}>
            {isPortuguese ? "English" : "Português"}
          </ListItemText>
        </MenuItem>
        {isInstallable && (
          <MenuItem
            onClick={() => {
              close();
              installApp();
            }}
            data-testid="install-app-menu-item"
          >
            <ListItemIcon>
              <DownloadIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>
              {t("navigation.install_app", "Instalar aplicativo")}
            </ListItemText>
          </MenuItem>
        )}
        {user?.is_super_admin && (
          <MenuItem
            component={RouterLink}
            to="/admin"
            onClick={close}
            data-testid="admin-menu-item"
          >
            <ListItemIcon>
              <AdminPanelSettingsOutlinedIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>
              {t("navigation.adminPanel", "Painel de administração")}
            </ListItemText>
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={() => logout(close)} data-testid="logout-menu-item">
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t("auth.logout", "Sair")}</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
