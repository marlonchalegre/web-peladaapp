import { useState, useEffect, useCallback } from "react";
import { Alert, Container, Snackbar, Tab, Tabs } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../app/providers/AuthContext";
import { Loading } from "../../../shared/components/Loading";
import PageHeader from "../../../shared/components/layout/PageHeader";
import { useAdminUsers } from "../hooks/useAdminUsers";
import { useAdminOrganizations } from "../hooks/useAdminOrganizations";
import { useAdminPeladas } from "../hooks/useAdminPeladas";
import { UsersTab } from "../components/UsersTab";
import { OrganizationsTab } from "../components/OrganizationsTab";
import { PeladasTab } from "../components/PeladasTab";
import { ResetPasswordDialog } from "../components/ResetPasswordDialog";
import { ConfirmDeleteUserDialog } from "../components/ConfirmDeleteUserDialog";
import { EditUserDialog } from "../components/EditUserDialog";
import { ManageOrgAdminsDialog } from "../components/ManageOrgAdminsDialog";
import { ConfirmDeleteOrgDialog } from "../components/ConfirmDeleteOrgDialog";
import { ConfirmDeletePeladaDialog } from "../components/ConfirmDeletePeladaDialog";
import { ManageFeatureFlagsDialog } from "../components/ManageFeatureFlagsDialog";
import SendNotificationDialog from "../../organizations/components/SendNotificationDialog";
import { type Organization } from "../../../shared/api/endpoints";

export default function AdminPanelPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  // Redirect if not global admin
  useEffect(() => {
    if (currentUser && !currentUser.is_super_admin) {
      navigate("/home");
    }
  }, [currentUser, navigate]);

  // Tab State
  const [tabValue, setTabValue] = useState(0);

  // Action / Feedback States
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastSeverity, setToastSeverity] = useState<
    "success" | "error" | "info"
  >("success");

  const showToast = useCallback(
    (message: string, severity: "success" | "error" | "info" = "success") => {
      setToastMessage(message);
      setToastSeverity(severity);
      setToastOpen(true);
    },
    [],
  );

  const adminUsers = useAdminUsers({ showToast, currentUser });
  const adminOrgs = useAdminOrganizations({ showToast });
  const adminPeladas = useAdminPeladas({ showToast });
  const [featureFlagsOrg, setFeatureFlagsOrg] = useState<Organization | null>(
    null,
  );
  const [sendNotificationOrg, setSendNotificationOrg] =
    useState<Organization | null>(null);

  // Load Initial Data & on Tab Switch
  useEffect(() => {
    if (tabValue === 0) {
      adminUsers.fetchUsers(adminUsers.userQuery, adminUsers.userPage);
    } else if (tabValue === 1) {
      adminOrgs.fetchOrganizations(adminOrgs.orgQuery, adminOrgs.orgPage);
    } else if (tabValue === 2) {
      adminPeladas.fetchPeladas(adminPeladas.peladaPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    tabValue,
    adminUsers.userPage,
    adminOrgs.orgPage,
    adminPeladas.peladaPage,
    adminUsers.fetchUsers,
    adminOrgs.fetchOrganizations,
    adminPeladas.fetchPeladas,
  ]);

  if (!currentUser || !currentUser.is_super_admin) {
    return <Loading />;
  }

  return (
    <Container sx={{ pb: { xs: 4, md: 8 } }}>
      <PageHeader title={t("admin.title")} subtitle={t("admin.subtitle")} />
      <Tabs
        value={tabValue}
        onChange={(_, value) => setTabValue(value)}
        aria-label={t("admin.title")}
        variant="scrollable"
        scrollButtons={false}
        sx={{ mb: 3, borderBottom: "1px solid", borderColor: "divider" }}
      >
        <Tab label={t("admin.tabs.users")} />
        <Tab label={t("admin.tabs.organizations")} />
        <Tab label={t("admin.tabs.peladas")} />
      </Tabs>

      {/* Users Tab Panel */}
      {tabValue === 0 && (
        <UsersTab
          users={adminUsers.users}
          usersLoading={adminUsers.usersLoading}
          userQuery={adminUsers.userQuery}
          setUserQuery={adminUsers.setUserQuery}
          userPage={adminUsers.userPage}
          userTotalPages={adminUsers.userTotalPages}
          onPageChange={(p) => {
            adminUsers.setUserPage(p);
            adminUsers.fetchUsers(adminUsers.userQuery, p);
          }}
          onSearchSubmit={adminUsers.handleUserSearch}
          onRefresh={() =>
            adminUsers.fetchUsers(adminUsers.userQuery, adminUsers.userPage)
          }
          onToggleBlock={adminUsers.handleToggleUserBlock}
          onToggleOrgCreation={adminUsers.handleToggleUserOrgCreation}
          onToggleGlobalAdmin={adminUsers.handleToggleUserGlobalAdmin}
          onOpenResetPassword={adminUsers.handleOpenResetPassword}
          onOpenDeleteUser={adminUsers.handleOpenDeleteUser}
          onOpenEditUser={adminUsers.handleOpenEditUser}
          actionInProgress={adminUsers.actionInProgress}
          currentUser={currentUser}
        />
      )}

      {/* Organizations Tab Panel */}
      {tabValue === 1 && (
        <OrganizationsTab
          organizations={adminOrgs.organizations}
          organizationsLoading={adminOrgs.organizationsLoading}
          orgQuery={adminOrgs.orgQuery}
          setOrgQuery={adminOrgs.setOrgQuery}
          orgPage={adminOrgs.orgPage}
          orgTotalPages={adminOrgs.orgTotalPages}
          onPageChange={(p) => {
            adminOrgs.setOrgPage(p);
            adminOrgs.fetchOrganizations(adminOrgs.orgQuery, p);
          }}
          onSearchSubmit={adminOrgs.handleOrgSearch}
          onRefresh={() =>
            adminOrgs.fetchOrganizations(adminOrgs.orgQuery, adminOrgs.orgPage)
          }
          onToggleBlock={adminOrgs.handleToggleOrgBlock}
          onOpenManageAdmins={adminOrgs.handleOpenManageAdmins}
          onOpenFeatureFlags={setFeatureFlagsOrg}
          onOpenSendNotification={setSendNotificationOrg}
          onOpenDeleteOrg={adminOrgs.handleOpenDeleteOrg}
          actionInProgress={adminOrgs.actionInProgress}
        />
      )}

      {/* Peladas Tab Panel */}
      {tabValue === 2 && (
        <PeladasTab
          peladas={adminPeladas.peladas}
          peladasLoading={adminPeladas.peladasLoading}
          peladaPage={adminPeladas.peladaPage}
          peladaTotalPages={adminPeladas.peladaTotalPages}
          onPageChange={(p) => {
            adminPeladas.setPeladaPage(p);
            adminPeladas.fetchPeladas(p);
          }}
          onRefresh={() => adminPeladas.fetchPeladas(adminPeladas.peladaPage)}
          onOpenDeletePelada={adminPeladas.handleOpenDeletePelada}
        />
      )}

      {/* Reset Password Dialog */}
      <ResetPasswordDialog
        open={Boolean(adminUsers.resetPasswordUser)}
        onClose={() => adminUsers.setResetPasswordUser(null)}
        user={adminUsers.resetPasswordUser}
        value={adminUsers.resetPasswordValue}
        onChange={adminUsers.setResetPasswordValue}
        error={adminUsers.resetPasswordError}
        loading={adminUsers.resetPasswordLoading}
        onConfirm={adminUsers.handleConfirmResetPassword}
      />

      {/* Confirm Delete User Dialog */}
      <ConfirmDeleteUserDialog
        open={Boolean(adminUsers.deleteUserTarget)}
        onClose={() => adminUsers.setDeleteUserTarget(null)}
        user={adminUsers.deleteUserTarget}
        loading={adminUsers.deleteUserLoading}
        onConfirm={adminUsers.handleConfirmDeleteUser}
      />

      {/* Edit User Dialog */}
      <EditUserDialog
        open={Boolean(adminUsers.editUserTarget)}
        onClose={() => adminUsers.setEditUserTarget(null)}
        user={adminUsers.editUserTarget}
        loading={adminUsers.editUserLoading}
        onConfirm={adminUsers.handleConfirmEditUser}
      />

      {/* Manage Org Admins Dialog */}
      <ManageOrgAdminsDialog
        open={Boolean(adminOrgs.manageAdminsOrg)}
        onClose={() => adminOrgs.setManageAdminsOrg(null)}
        organization={adminOrgs.manageAdminsOrg}
        showToast={showToast}
      />

      {/* Manage Org Feature Flags Dialog */}
      <ManageFeatureFlagsDialog
        open={Boolean(featureFlagsOrg)}
        onClose={() => setFeatureFlagsOrg(null)}
        organization={featureFlagsOrg}
        showToast={showToast}
      />

      {/* Send Notification Dialog */}
      <SendNotificationDialog
        open={Boolean(sendNotificationOrg)}
        onClose={() => setSendNotificationOrg(null)}
        organization={sendNotificationOrg}
        showToast={showToast}
      />

      {/* Confirm Delete Org Dialog */}
      <ConfirmDeleteOrgDialog
        open={Boolean(adminOrgs.deleteOrgTarget)}
        onClose={() => adminOrgs.setDeleteOrgTarget(null)}
        organization={adminOrgs.deleteOrgTarget}
        loading={adminOrgs.deleteOrgLoading}
        onConfirm={adminOrgs.handleConfirmDeleteOrg}
      />

      {/* Confirm Delete Pelada Dialog */}
      <ConfirmDeletePeladaDialog
        open={Boolean(adminPeladas.deletePeladaTarget)}
        onClose={() => adminPeladas.setDeletePeladaTarget(null)}
        pelada={adminPeladas.deletePeladaTarget}
        loading={adminPeladas.deletePeladaLoading}
        onConfirm={adminPeladas.handleConfirmDeletePelada}
      />

      {/* Snackbar notification */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setToastOpen(false)}
          severity={toastSeverity}
          sx={{ width: "100%" }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
}
