import {
  Box,
  IconButton,
  TableCell,
  TableRow,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import FlagIcon from "@mui/icons-material/Flag";
import SendIcon from "@mui/icons-material/Send";
import SettingsIcon from "@mui/icons-material/Settings";
import { useTranslation } from "react-i18next";
import { type Organization } from "../../../shared/api/endpoints";
import AdminList from "./AdminList";
import AdminSwitchCell from "./AdminSwitchCell";

export interface OrganizationsTabProps {
  organizations: Organization[];
  organizationsLoading: boolean;
  orgQuery: string;
  setOrgQuery: (val: string) => void;
  orgPage: number;
  orgTotalPages: number;
  onPageChange: (page: number) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  onRefresh: () => void;
  onToggleBlock: (org: Organization) => void;
  onOpenManageAdmins: (org: Organization) => void;
  onOpenDeleteOrg: (org: Organization) => void;
  onOpenFeatureFlags: (org: Organization) => void;
  onOpenSendNotification: (org: Organization) => void;
  actionInProgress: string | null;
}

export function OrganizationsTab({
  organizations,
  organizationsLoading,
  orgQuery,
  setOrgQuery,
  orgPage,
  orgTotalPages,
  onPageChange,
  onSearchSubmit,
  onRefresh,
  onToggleBlock,
  onOpenManageAdmins,
  onOpenDeleteOrg,
  onOpenFeatureFlags,
  onOpenSendNotification,
  actionInProgress,
}: OrganizationsTabProps) {
  const { t } = useTranslation();

  return (
    <AdminList
      title={t("admin.sections.orgs.title")}
      loading={organizationsLoading}
      isEmpty={organizations.length === 0}
      emptyText={t("admin.table.no_orgs_found")}
      onRefresh={onRefresh}
      search={{
        value: orgQuery,
        placeholder: t("admin.sections.orgs.search_placeholder"),
        onChange: setOrgQuery,
        onSubmit: onSearchSubmit,
      }}
      page={orgPage}
      totalPages={orgTotalPages}
      onPageChange={onPageChange}
      columns={[
        { key: "name", label: t("admin.table.org_name") },
        { key: "blocked", label: t("admin.table.blocked"), align: "center" },
        { key: "actions", label: t("admin.table.actions"), align: "right" },
      ]}
    >
      {organizations.map((org) => (
        <TableRow key={org.id}>
          <TableCell sx={{ gridColumn: "1 / -1" }}>
            <Typography sx={{ fontWeight: 600, overflowWrap: "anywhere" }}>
              {org.name}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", overflowWrap: "anywhere" }}
            >
              {org.id}
            </Typography>
          </TableCell>
          <AdminSwitchCell
            label={t("admin.table.blocked")}
            subject={org.name}
            checked={!!org.is_blocked}
            onChange={() => onToggleBlock(org)}
            disabled={actionInProgress === `org-block-${org.id}`}
            color="error"
          />
          <TableCell align="right" sx={{ gridColumn: "1 / -1" }}>
            <Box
              sx={{ display: "flex", justifyContent: "flex-end", mr: -1.25 }}
            >
              <IconButton
                onClick={() => onOpenManageAdmins(org)}
                title={t("admin.actions.manage_admins")}
                aria-label={t("admin.actions.manage_admins")}
                data-testid={`manage-admins-btn-${org.id}`}
              >
                <SettingsIcon />
              </IconButton>
              <IconButton
                onClick={() => onOpenFeatureFlags(org)}
                title={t("admin.actions.manage_feature_flags")}
                aria-label={t("admin.actions.manage_feature_flags")}
                data-testid={`manage-feature-flags-btn-${org.id}`}
              >
                <FlagIcon />
              </IconButton>
              <IconButton
                onClick={() => onOpenSendNotification(org)}
                title={t("admin.actions.send_notification")}
                aria-label={t("admin.actions.send_notification")}
                data-testid={`send-notification-btn-${org.id}`}
              >
                <SendIcon />
              </IconButton>
              <IconButton
                color="error"
                onClick={() => onOpenDeleteOrg(org)}
                title={t("admin.actions.delete_org")}
                aria-label={t("admin.actions.delete_org")}
                data-testid={`delete-org-btn-${org.id}`}
              >
                <DeleteIcon />
              </IconButton>
            </Box>
          </TableCell>
        </TableRow>
      ))}
    </AdminList>
  );
}
