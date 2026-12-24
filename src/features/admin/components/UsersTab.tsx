import {
  Box,
  IconButton,
  TableCell,
  TableRow,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import KeyIcon from "@mui/icons-material/VpnKey";
import { useTranslation } from "react-i18next";
import { type User } from "../../../shared/api/endpoints";
import { SecureAvatar } from "../../../shared/components/SecureAvatar";
import { getInitials } from "../../../shared/utils/initials";
import AdminList from "./AdminList";
import AdminSwitchCell from "./AdminSwitchCell";

export interface UsersTabProps {
  users: User[];
  usersLoading: boolean;
  userQuery: string;
  setUserQuery: (val: string) => void;
  userPage: number;
  userTotalPages: number;
  onPageChange: (page: number) => void;
  onSearchSubmit: (e: React.FormEvent) => void;
  onRefresh: () => void;
  onToggleBlock: (user: User) => void;
  onToggleOrgCreation: (user: User) => void;
  onToggleGlobalAdmin: (user: User) => void;
  onOpenResetPassword: (user: User) => void;
  onOpenDeleteUser: (user: User) => void;
  onOpenEditUser: (user: User) => void;
  actionInProgress: string | null;
  currentUser: { id: string } | null;
}

export function UsersTab({
  users,
  usersLoading,
  userQuery,
  setUserQuery,
  userPage,
  userTotalPages,
  onPageChange,
  onSearchSubmit,
  onRefresh,
  onToggleBlock,
  onToggleOrgCreation,
  onToggleGlobalAdmin,
  onOpenResetPassword,
  onOpenDeleteUser,
  onOpenEditUser,
  actionInProgress,
  currentUser,
}: UsersTabProps) {
  const { t } = useTranslation();

  return (
    <AdminList
      title={t("admin.sections.users.title")}
      loading={usersLoading}
      isEmpty={users.length === 0}
      emptyText={t("admin.table.no_users_found")}
      onRefresh={onRefresh}
      search={{
        value: userQuery,
        placeholder: t("admin.sections.users.search_placeholder"),
        onChange: setUserQuery,
        onSubmit: onSearchSubmit,
      }}
      page={userPage}
      totalPages={userTotalPages}
      onPageChange={onPageChange}
      columns={[
        { key: "user", label: t("admin.table.user") },
        {
          key: "blocked",
          label: t("admin.table.user_blocked"),
          align: "center",
        },
        {
          key: "create",
          label: t("admin.table.allow_org_creation"),
          align: "center",
        },
        { key: "admin", label: t("admin.table.global_admin"), align: "center" },
        { key: "actions", label: t("admin.table.actions"), align: "right" },
      ]}
    >
      {users.map((user) => (
        <TableRow key={user.id}>
          <TableCell sx={{ gridColumn: "1 / -1" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <SecureAvatar
                userId={user.id}
                filename={user.avatar_filename}
                fallbackText={getInitials(user.name)}
                sx={{
                  width: 40,
                  height: 40,
                  fontSize: "0.875rem",
                  flexShrink: 0,
                }}
              />
              <Box sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
                <Typography sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                  {user.name}
                </Typography>
                {[
                  [
                    `@${user.username}`,
                    user.position &&
                      t(
                        `common.positions.${user.position.toLowerCase()}`,
                        user.position,
                      ),
                  ]
                    .filter(Boolean)
                    .join(", "),
                  user.email,
                  user.phone,
                ]
                  .filter(Boolean)
                  .map((line) => (
                    <Typography
                      key={line}
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      {line}
                    </Typography>
                  ))}
              </Box>
            </Box>
          </TableCell>
          <AdminSwitchCell
            label={t("admin.table.user_blocked")}
            subject={user.name}
            checked={!!user.is_blocked}
            onChange={() => onToggleBlock(user)}
            disabled={actionInProgress === `block-${user.id}`}
            color="error"
          />
          <AdminSwitchCell
            label={t("admin.table.allow_org_creation")}
            subject={user.name}
            checked={user.allow_org_creation !== false}
            onChange={() => onToggleOrgCreation(user)}
            disabled={actionInProgress === `org-creation-${user.id}`}
          />
          <AdminSwitchCell
            label={t("admin.table.global_admin")}
            subject={user.name}
            checked={!!user.is_super_admin}
            onChange={() => onToggleGlobalAdmin(user)}
            disabled={
              actionInProgress === `global-admin-${user.id}` ||
              user.id === currentUser?.id
            }
          />
          <TableCell align="right" sx={{ gridColumn: "1 / -1" }}>
            <Box
              sx={{ display: "flex", justifyContent: "flex-end", mr: -1.25 }}
            >
              <IconButton
                onClick={() => onOpenEditUser(user)}
                title={t("admin.actions.edit_user")}
                aria-label={t("admin.actions.edit_user")}
                data-testid={`edit-user-btn-${user.id}`}
              >
                <EditIcon />
              </IconButton>
              <IconButton
                onClick={() => onOpenResetPassword(user)}
                title={t("admin.actions.reset_password")}
                aria-label={t("admin.actions.reset_password")}
                data-testid={`reset-password-btn-${user.id}`}
              >
                <KeyIcon />
              </IconButton>
              <IconButton
                color="error"
                onClick={() => onOpenDeleteUser(user)}
                disabled={user.id === currentUser?.id}
                title={t("admin.actions.remove_user")}
                aria-label={t("admin.actions.remove_user")}
                data-testid={`delete-user-btn-${user.id}`}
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
