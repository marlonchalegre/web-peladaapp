import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import EmptyState from "../../../shared/components/layout/EmptyState";
import { getInitials } from "../../../shared/utils/initials";
import type { OrganizationWithRole } from "../hooks/useUserOrganizations";

interface OrganizationsListProps {
  adminOrgs: OrganizationWithRole[];
  memberOrgs: OrganizationWithRole[];
}

/** One row per group: open it, or go straight to managing it. */
export default function OrganizationsList({
  adminOrgs,
  memberOrgs,
}: OrganizationsListProps) {
  const { t } = useTranslation();
  const organizations = [...adminOrgs, ...memberOrgs];

  if (organizations.length === 0) {
    return (
      <EmptyState
        title={t("home.sections.groups.empty", "Você ainda não tem grupo")}
        description={t(
          "home.sections.groups.empty_desc",
          "Crie o seu ou peça o link de convite para quem organiza a pelada.",
        )}
      />
    );
  }

  return (
    <Box
      component="ul"
      data-testid="admin-orgs-list"
      sx={{ listStyle: "none", m: 0, p: 0 }}
    >
      {organizations.map((org) => {
        const isAdmin = org.role === "admin";
        return (
          <Box
            component="li"
            key={org.id}
            sx={{
              display: "flex",
              alignItems: "center",
              pr: 1,
              "& + &": { borderTop: "1px solid", borderColor: "divider" },
            }}
          >
            <Box
              component={RouterLink}
              to={`/organizations/${org.id}`}
              data-testid={`org-link-${org.name}`}
              aria-label={org.name}
              sx={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                minHeight: 68,
                px: 2,
                color: "text.primary",
                textDecoration: "none",
                "&:hover": { bgcolor: "action.hover" },
                "&:focus-visible": { outlineOffset: "-2px" },
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "14px",
                  bgcolor: "primary.light",
                  color: "primary.dark",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 800,
                  fontStretch: "75%",
                  flexShrink: 0,
                }}
              >
                {getInitials(org.name, "MP")}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 700 }}>
                  {org.name}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {isAdmin
                    ? t("common.roles.admin", "Administrador")
                    : t("common.roles.player", "Jogador")}
                </Typography>
              </Box>
              {!isAdmin && (
                <ChevronRightIcon sx={{ color: "text.secondary" }} />
              )}
            </Box>
            {isAdmin && (
              <Tooltip title={t("common.actions.manage", "Gerenciar")}>
                <IconButton
                  component={RouterLink}
                  to={`/organizations/${org.id}/management`}
                  aria-label={t(
                    "home.actions.manage_group",
                    "Gerenciar {{name}}",
                    { name: org.name },
                  )}
                  data-testid={`manage-org-${org.id}`}
                >
                  <SettingsOutlinedIcon />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        );
      })}
    </Box>
  );
}
