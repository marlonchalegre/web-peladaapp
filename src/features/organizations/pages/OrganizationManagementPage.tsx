import { useParams, useSearchParams } from "react-router-dom";
import { useState, useMemo } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../app/providers/AuthContext";
import { Loading } from "../../../shared/components/Loading";
import AddPlayersDialog from "../components/AddPlayersDialog";
import InvitePlayerDialog from "../components/InvitePlayerDialog";
import { useOrganizationManagement } from "../hooks/useOrganizationManagement";
import MembersSection from "../components/MembersSection";
import FinanceSection from "../components/FinanceSection";
import AdminsSection from "../components/AdminsSection";
import SubstitutionsSection from "../components/SubstitutionsSection";
import MonthlyWaitlistSection from "../components/MonthlyWaitlistSection";
import InvitationsList from "../components/InvitationsList";
import DangerZoneSection from "../components/DangerZoneSection";
import WahaConfigSection from "../components/WahaConfigSection";
import DeleteOrganizationDialog from "../components/DeleteOrganizationDialog";
import PlayerRatingsContent from "../components/PlayerRatingsContent";
import Section from "../../../shared/components/layout/Section";
import ManagementNav from "../components/ManagementNav";
import { resolveManagementSection } from "../utils/managementSections";
import GroupTabsBar from "../components/GroupTabsBar";
import PrettyConfirmDialog from "../../../shared/components/PrettyConfirmDialog";
import { PremiumFeatureLock } from "../../../shared/components/PremiumFeatureLock";
import GeneralSettingsSection from "../components/GeneralSettingsSection";
import SendNotificationDialog from "../components/SendNotificationDialog";

interface TabPanelProps {
  children?: React.ReactNode;
  index: string;
  value: string;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div hidden={value !== index} id={`org-mgmt-tabpanel-${index}`} {...other}>
      {value === index && children}
    </div>
  );
}

export default function OrganizationManagementPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const orgId = id!;

  const requestedTab = searchParams.get("tab");
  const page = parseInt(searchParams.get("page") || "0", 10);
  const rowsPerPage = parseInt(searchParams.get("limit") || "10", 10);

  const [isSendNotificationOpen, setIsSendNotificationOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    severity: "success" | "error" | "info";
  } | null>(null);

  const showToast = (
    message: string,
    severity: "success" | "error" | "info" = "success",
  ) => {
    setToast({ message, severity });
  };

  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const handlePageChange = (newPage: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("page", newPage.toString());
      return next;
    });
  };

  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("limit", newRowsPerPage.toString());
      next.set("page", "0");
      return next;
    });
  };

  const {
    org,
    players,
    admins,
    invitations,
    substitutions,
    loading,
    error,
    setError,
    actionLoading,
    isAddPlayersOpen,
    setIsAddPlayersOpen,
    isInviteOpen,
    setIsInviteOpen,
    publicInviteLink,
    invitedUser,
    setInvitedUser,
    selectedUserIds,
    setSelectedUserIds,
    selectedAdminUserId,
    setSelectedAdminUserId,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    confirmOrgName,
    setConfirmOrgName,
    usersMap,
    playersNotAdmins,
    handleRemovePlayer,
    handleUpdatePlayer,
    handleRevokeInvitation,
    handleResetInviteLink,
    handleAddAdmin,
    handleRemoveAdmin,
    handleAddPlayers,
    handleInvitePlayer,
    handleDeleteOrganization,
    handleCreateSubstitution,
    handleEndSubstitution,
    waitlist,
    handleAddWaitlistCandidate,
    handleRemoveWaitlistCandidate,
    handlePromoteWaitlistCandidate,
    refreshPlayers,
    fetchInviteLink,
    fetchData,
    featureFlags,
  } = useOrganizationManagement(orgId);

  const [playerToRemove, setPlayerToRemove] = useState<string | null>(null);
  const [invitationToRevoke, setInvitationToRevoke] = useState<string | null>(
    null,
  );

  const { user } = useAuth();
  const isAdmin = useMemo(() => {
    if (!user) return false;
    if (user.is_super_admin) return true;
    if (org?.owner_id === user.id) return true;
    if (!admins) return false;
    return admins.some((a) => a.user_id === user.id);
  }, [user, admins, org]);

  const section = resolveManagementSection(requestedTab, isAdmin);
  const activeTab = section.key;

  const excludeUserIds = useMemo(
    () => new Set(players.map((p) => p.user_id)),
    [players],
  );

  const renderPremiumLock = (
    key: string,
    defaults: {
      title: string;
      description: string;
      benefits: [string, string, string];
    },
  ) => (
    <PremiumFeatureLock
      title={t(`common.premium.${key}_title`, defaults.title)}
      description={t(`common.premium.${key}_description`, defaults.description)}
      benefits={[
        t(`common.premium.${key}_benefit1`, defaults.benefits[0]),
        t(`common.premium.${key}_benefit2`, defaults.benefits[1]),
        t(`common.premium.${key}_benefit3`, defaults.benefits[2]),
      ]}
    />
  );

  if (loading && !org)
    return (
      <Loading message={t("common.loading")} data-testid="org-mgmt-loading" />
    );
  if (!org)
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">
          {error || t("organizations.error.load_failed")}
        </Alert>
      </Container>
    );

  return (
    <Box data-testid="org-mgmt-container">
      <GroupTabsBar
        orgId={orgId}
        orgName={org.name}
        active={section.group}
        playersCount={players.length}
        isAdmin={isAdmin}
        featureFlags={featureFlags}
      />
      <Container sx={{ pt: { xs: 1.5, md: 3 }, pb: 6 }}>
        <ManagementNav
          orgId={orgId}
          group={section.group}
          active={activeTab}
          isAdmin={isAdmin}
        />
        {error && (
          <Alert
            severity="error"
            sx={{ mt: 2 }}
            onClose={() => setError(null)}
            data-testid="org-mgmt-error"
          >
            {error}
          </Alert>
        )}
        <Box sx={{ mt: { xs: 2, md: 3 } }}>
          <TabPanel value={activeTab} index="members">
            <MembersSection
              players={players}
              usersMap={usersMap}
              isAdmin={isAdmin}
              onAddClick={() => {
                setSelectedUserIds(new Set());
                setIsAddPlayersOpen(true);
              }}
              onInviteClick={() => setIsInviteOpen(true)}
              onRemovePlayer={setPlayerToRemove}
              onUpdatePlayer={handleUpdatePlayer}
              actionLoading={actionLoading}
              page={page}
              rowsPerPage={rowsPerPage}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleRowsPerPageChange}
            />
          </TabPanel>

          <TabPanel value={activeTab} index="finance">
            {featureFlags?.finance_control !== false ? (
              <FinanceSection orgId={orgId} isAdmin={isAdmin} />
            ) : (
              renderPremiumLock("finance", {
                title: "Controle Financeiro Premium",
                description:
                  "Monitore o fluxo de caixa, pagamentos de mensalistas e diaristas, e controle a saúde financeira do seu grupo.",
                benefits: [
                  "Fluxo de caixa completo de receitas e despesas",
                  "Acompanhamento detalhado de pagamentos por jogador",
                  "Histórico completo de transações da organização",
                ],
              })
            )}
          </TabPanel>

          <TabPanel value={activeTab} index="substitutions">
            {featureFlags?.monthly_substitutions !== false ? (
              <SubstitutionsSection
                players={players}
                substitutions={substitutions}
                isAdmin={isAdmin}
                onCreateSubstitution={handleCreateSubstitution}
                onEndSubstitution={handleEndSubstitution}
                actionLoading={actionLoading}
              />
            ) : (
              renderPremiumLock("substitutions", {
                title: "Substituições de Mensalistas",
                description:
                  "Gerencie o afastamento temporário ou definitivo de mensalistas e a substituição por diaristas de forma automática.",
                benefits: [
                  "Substituições temporárias com data de término",
                  "Substituições permanentes de membros",
                  "Histórico de substituições realizadas",
                ],
              })
            )}
          </TabPanel>

          <TabPanel value={activeTab} index="waitlist">
            <MonthlyWaitlistSection
              waitlist={waitlist}
              players={players}
              onAddCandidate={async (playerId) => {
                await handleAddWaitlistCandidate(playerId);
                showToast(t("organizations.management.waitlist.success.added"));
              }}
              onRemoveCandidate={async (playerId) => {
                await handleRemoveWaitlistCandidate(playerId);
                showToast(
                  t("organizations.management.waitlist.success.removed"),
                );
              }}
              onPromoteCandidate={async (playerId) => {
                await handlePromoteWaitlistCandidate(playerId);
                showToast(
                  t("organizations.management.waitlist.success.promoted"),
                );
              }}
              actionLoading={actionLoading}
            />
          </TabPanel>

          <TabPanel value={activeTab} index="ratings">
            {featureFlags?.player_characteristics !== false ? (
              <PlayerRatingsContent
                orgId={orgId}
                initialPlayers={players}
                onUpdateSuccess={refreshPlayers}
              />
            ) : (
              renderPremiumLock("characteristics", {
                title: "Avaliações e Características de Jogadores",
                description:
                  "Defina os atributos técnicos e físicos de seus atletas para gerar gráficos de radar personalizados.",
                benefits: [
                  "Gráficos de radar de habilidades de 6 eixos",
                  "Atributos personalizados (Chute, Velocidade, Passe, etc.)",
                  "Melhor balanceamento de times baseado em dados reais",
                ],
              })
            )}
          </TabPanel>

          <TabPanel value={activeTab} index="admins">
            <AdminsSection
              admins={admins}
              playersNotAdmins={playersNotAdmins}
              selectedAdminUserId={selectedAdminUserId}
              onAdminUserChange={setSelectedAdminUserId}
              onAddAdmin={handleAddAdmin}
              onRemoveAdmin={handleRemoveAdmin}
              actionLoading={actionLoading}
            />
          </TabPanel>

          <TabPanel value={activeTab} index="invitations">
            <InvitationsList
              invitations={invitations}
              publicInviteLink={publicInviteLink}
              onRevoke={setInvitationToRevoke}
              onResetLink={() => setIsResetConfirmOpen(true)}
              onInviteClick={() => setIsInviteOpen(true)}
              actionLoading={actionLoading}
            />
          </TabPanel>

          <TabPanel value={activeTab} index="waha">
            {featureFlags?.waha_communications !== false ? (
              <WahaConfigSection
                organization={org}
                onUpdateSuccess={() => fetchData(true)}
              />
            ) : (
              renderPremiumLock("waha", {
                title: "Comunicações Automatizadas via WhatsApp",
                description:
                  "Integre sua organização com o WhatsApp para automatizar notificações de peladas, presenças e listas de espera.",
                benefits: [
                  "Notificações automáticas de novos eventos",
                  "Alertas de confirmação de presença",
                  "Integração direta com o serviço WAHA API",
                ],
              })
            )}
          </TabPanel>

          <TabPanel value={activeTab} index="settings">
            {isAdmin && (
              <Stack spacing={4} sx={{ maxWidth: 760 }}>
                <GeneralSettingsSection
                  organization={org}
                  onUpdateSuccess={() => fetchData(true)}
                />

                <Section
                  title={t("organizations.management.notifications.card_title")}
                >
                  <Typography sx={{ mb: 2 }}>
                    {t("organizations.management.notifications.card_desc")}
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={() => setIsSendNotificationOpen(true)}
                    startIcon={<SendIcon />}
                    data-testid="open-send-notification-btn"
                  >
                    {t("organizations.management.notifications.button_send")}
                  </Button>
                </Section>

                <DangerZoneSection
                  orgName={org.name}
                  onDeleteClick={() => setIsDeleteDialogOpen(true)}
                  actionLoading={actionLoading}
                />
              </Stack>
            )}
          </TabPanel>
        </Box>
        <DeleteOrganizationDialog
          open={isDeleteDialogOpen}
          orgName={org.name}
          confirmName={confirmOrgName}
          onConfirmNameChange={setConfirmOrgName}
          onClose={() => {
            setIsDeleteDialogOpen(false);
            setConfirmOrgName("");
          }}
          onDelete={handleDeleteOrganization}
          actionLoading={actionLoading}
        />
        <AddPlayersDialog
          open={isAddPlayersOpen}
          selectedIds={selectedUserIds}
          onSelectAll={(ids) => setSelectedUserIds(new Set(ids))}
          onClear={() => setSelectedUserIds(new Set())}
          onToggle={(id, checked) =>
            setSelectedUserIds((prev) => {
              const next = new Set(prev);
              if (checked) next.add(id);
              else next.delete(id);
              return next;
            })
          }
          onAddSelected={() => handleAddPlayers()}
          onClose={() => setIsAddPlayersOpen(false)}
          excludeUserIds={excludeUserIds}
        />
        <InvitePlayerDialog
          open={isInviteOpen}
          onClose={() => setIsInviteOpen(false)}
          onInvite={handleInvitePlayer}
          invitedUser={invitedUser}
          onClearInvited={() => setInvitedUser(null)}
          publicInviteLink={publicInviteLink}
          onFetchPublicLink={fetchInviteLink}
          onResetPublicLink={() => setIsResetConfirmOpen(true)}
          loading={actionLoading}
        />
        <PrettyConfirmDialog
          open={playerToRemove !== null}
          onClose={() => setPlayerToRemove(null)}
          onConfirm={async () => {
            if (playerToRemove) await handleRemovePlayer(playerToRemove);
            setPlayerToRemove(null);
          }}
          title={t("organizations.management.remove_member_title")}
          description={t("organizations.management.remove_member_confirm")}
          confirmLabel={t("common.remove")}
          severity="error"
          loading={actionLoading}
        />
        <PrettyConfirmDialog
          open={invitationToRevoke !== null}
          onClose={() => setInvitationToRevoke(null)}
          onConfirm={async () => {
            if (invitationToRevoke)
              await handleRevokeInvitation(invitationToRevoke);
            setInvitationToRevoke(null);
          }}
          title={t("organizations.management.revoke_invitation_title")}
          description={t("organizations.management.revoke_invitation_confirm")}
          confirmLabel={t("organizations.management.revoke_invitation_action")}
          severity="error"
          loading={actionLoading}
        />
        <PrettyConfirmDialog
          open={isResetConfirmOpen}
          onClose={() => setIsResetConfirmOpen(false)}
          onConfirm={handleResetInviteLink}
          title={t(
            "organizations.management.reset_invite_link_title",
            "Redefinir Link de Convite",
          )}
          description={t(
            "organizations.management.reset_invite_link_confirm",
            "Tem certeza que deseja redefinir o link de convite? O link atual deixará de funcionar imediatamente.",
          )}
          confirmLabel={t("common.reset", "Redefinir")}
          severity="warning"
        />
        <SendNotificationDialog
          open={isSendNotificationOpen}
          onClose={() => setIsSendNotificationOpen(false)}
          organization={org}
          showToast={showToast}
        />
        <Snackbar
          open={Boolean(toast)}
          autoHideDuration={4000}
          onClose={() => setToast(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            onClose={() => setToast(null)}
            severity={toast?.severity || "success"}
            sx={{ width: "100%" }}
          >
            {toast?.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}
