import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import { useTranslation } from "react-i18next";
import Section from "../../../shared/components/layout/Section";
import {
  type User,
  type OrganizationAdmin,
} from "../../../shared/api/endpoints";

interface AdminsSectionProps {
  admins: OrganizationAdmin[];
  playersNotAdmins: User[];
  selectedAdminUserId: string | "";
  onAdminUserChange: (value: string | "") => void;
  onAddAdmin: () => void;
  onRemoveAdmin: (userId: string) => void;
  actionLoading: boolean;
}

export default function AdminsSection({
  admins,
  playersNotAdmins,
  selectedAdminUserId,
  onAdminUserChange,
  onAddAdmin,
  onRemoveAdmin,
  actionLoading,
}: AdminsSectionProps) {
  const { t } = useTranslation();

  return (
    <Stack spacing={4} sx={{ maxWidth: 760 }}>
      <Section
        isPage
        title={t("organizations.management.sections.admins")}
        description={t("organizations.management.sections.admins_desc")}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.5,
          }}
        >
          <TextField
            select
            fullWidth
            size="small"
            value={selectedAdminUserId}
            onChange={(e) =>
              onAdminUserChange(e.target.value === "" ? "" : e.target.value)
            }
            disabled={actionLoading || playersNotAdmins.length === 0}
            data-testid="admin-select"
            label={
              playersNotAdmins.length === 0
                ? t("organizations.dialog.manage_admins.all_users_are_admins")
                : t("organizations.dialog.manage_admins.select_user_label")
            }
          >
            <MenuItem value="" data-testid="admin-option-empty">
              {t("common.select_placeholder")}
            </MenuItem>
            {playersNotAdmins.map((user) => (
              <MenuItem
                key={user.id}
                value={user.id}
                data-testid={`admin-option-${user.id}`}
              >
                {user.name} ({user.email})
              </MenuItem>
            ))}
          </TextField>
          <Button
            variant="contained"
            onClick={onAddAdmin}
            disabled={actionLoading || selectedAdminUserId === ""}
            data-testid="add-admin-button"
            startIcon={
              actionLoading ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <AddIcon />
              )
            }
            sx={{ flexShrink: 0 }}
          >
            {t("common.add")}
          </Button>
        </Box>
      </Section>

      <Section
        flush
        title={t("organizations.dialog.manage_admins.current_admins_title")}
      >
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
          {admins.map((admin) => {
            const name =
              admin.user_name ||
              t("organizations.dialog.manage_admins.user_fallback", {
                id: admin.user_id,
              });
            const isLast = admins.length === 1;
            return (
              <Box
                component="li"
                key={admin.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 2,
                  py: 1,
                  minHeight: 60,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  "&:last-of-type": { borderBottom: 0 },
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 600 }}>
                    {name}
                  </Typography>
                  {admin.user_email && (
                    <Typography
                      variant="body2"
                      noWrap
                      sx={{ color: "text.secondary" }}
                    >
                      {admin.user_email}
                    </Typography>
                  )}
                </Box>
                <IconButton
                  onClick={() => onRemoveAdmin(admin.user_id)}
                  disabled={actionLoading || isLast}
                  aria-label={t(
                    "organizations.dialog.manage_admins.remove_named",
                    { name },
                  )}
                  title={
                    isLast
                      ? t(
                          "organizations.dialog.manage_admins.cannot_remove_last_admin_tooltip",
                        )
                      : t(
                          "organizations.dialog.manage_admins.remove_admin_tooltip",
                        )
                  }
                  sx={{
                    color: "text.secondary",
                    "&:hover": { color: "error.main" },
                  }}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            );
          })}
        </Box>
      </Section>
    </Stack>
  );
}
