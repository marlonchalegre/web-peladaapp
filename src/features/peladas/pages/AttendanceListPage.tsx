import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/Loading";
import PeladaPitchCard from "../../../shared/components/PeladaPitchCard";
import ActionBar from "../../../shared/components/layout/ActionBar";
import ChoiceBar from "../../../shared/components/layout/ChoiceBar";
import EmptyState from "../../../shared/components/layout/EmptyState";
import PageHeader from "../../../shared/components/layout/PageHeader";
import Section from "../../../shared/components/layout/Section";
import { useCopyFeedback } from "../../../shared/hooks/useCopyFeedback";
import { api } from "../../../shared/api/client";
import { createApi } from "../../../shared/api/endpoints";
import { useAuth } from "../../../app/providers/AuthContext";
import AttendanceRow, {
  type AttendanceListKey,
} from "../components/attendance/AttendanceRow";
import DailyFeesSection from "../components/attendance/DailyFeesSection";
import OwnAnswer from "../components/attendance/OwnAnswer";
import PendingReminderSection from "../components/attendance/PendingReminderSection";
import PeladaTabsBar from "../components/PeladaTabsBar";
import { useAttendance, type PlayerWithUser } from "../hooks/useAttendance";
import { copyToClipboard } from "../utils/exportUtils";
import {
  formatMemberType,
  getDailyFeesSummary,
  getPaidPlayerIds,
  getPlayerPosition,
  isGoalkeeperPosition,
  isMensalista,
} from "../utils/playerUtils";

const endpoints = createApi(api);

export default function AttendanceListPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const peladaId = id!;
  const { user } = useAuth();
  const isPhone = useMediaQuery(useTheme().breakpoints.down("md"));
  const [isOrgAdmin, setIsOrgAdmin] = useState(false);
  const [closing, setClosing] = useState(false);
  const [refund, setRefund] = useState<PlayerWithUser | null>(null);
  const [list, setList] = useState<AttendanceListKey>("confirmed");

  const {
    pelada,
    confirmed,
    waitlist,
    declined,
    pending,
    isAdmin,
    loading,
    error,
    clearError,
    updatingPlayers,
    currentPlayerAsPlayer,
    isUpdatingSelf,
    peladaTransactions,
    organizationFinance,
    handleUpdateAttendance,
    handleCloseAttendance,
    handleMarkPaid,
    handleReversePayment,
    handleSendAttendanceReminder,
  } = useAttendance(peladaId);

  const orgId = pelada?.organization_id;
  const isAnyAdmin = Boolean(
    pelada?.is_admin ||
    isAdmin ||
    isOrgAdmin ||
    (user &&
      orgId &&
      (pelada?.creator_id === user.id || user.admin_orgs?.includes(orgId))),
  );

  useEffect(() => {
    if (!orgId || !user || isAnyAdmin) return;
    let active = true;
    endpoints
      .listAdminsByOrganization(orgId)
      .then((admins) => {
        if (active && admins.some((admin) => admin.user_id === user.id)) {
          setIsOrgAdmin(true);
        }
      })
      .catch((err) => console.error("Failed to check admin status", err));
    return () => {
      active = false;
    };
  }, [orgId, user, isAnyAdmin]);

  const { copied, triggerCopy } = useCopyFeedback(() =>
    copyToClipboard(
      confirmed
        .map(
          (player, index) =>
            `${index + 1}. ${player.user?.name || t("common.positions.player")} (${formatMemberType(player.member_type, t)})`,
        )
        .join("\n"),
    ),
  );

  const paidPlayerIds = useMemo(
    () => getPaidPlayerIds(peladaTransactions),
    [peladaTransactions],
  );

  if (loading && !pelada) return <Loading message={t("common.loading")} />;
  if (!pelada)
    return (
      <Container sx={{ pt: 4 }}>
        <EmptyState title={error ?? t("peladas.error.not_found")} />
      </Container>
    );

  const lists: Record<AttendanceListKey, PlayerWithUser[]> = {
    confirmed,
    waitlist,
    pending,
    declined,
  };
  const labels: Record<AttendanceListKey, string> = {
    confirmed: t("peladas.attendance.list.confirmed", "Confirmados"),
    waitlist: t("peladas.attendance.list.waitlist", "Lista de espera"),
    pending: t("peladas.attendance.list.pending", "Sem resposta"),
    declined: t("peladas.attendance.list.declined", "Não vão"),
  };
  const emptyMessages: Record<AttendanceListKey, string> = {
    confirmed: t("peladas.attendance.empty.confirmed"),
    waitlist: t("peladas.attendance.empty.waitlist"),
    pending: t("peladas.attendance.empty.pending"),
    declined: t("peladas.attendance.empty.declined"),
  };
  const players = lists[list];
  const goalkeepers = confirmed.filter((player) =>
    isGoalkeeperPosition(getPlayerPosition(player)),
  ).length;
  const ownStatus = currentPlayerAsPlayer?.attendance_status;
  const fees = getDailyFeesSummary(
    confirmed,
    paidPlayerIds,
    peladaTransactions,
    organizationFinance?.diarista_price ?? 0,
  );
  const hasFees =
    isAnyAdmin &&
    (fees.totalDiariasAmount > 0 ||
      confirmed.some((player) => !isMensalista(player.member_type)));
  const hasSide = hasFees || pending.length > 0;
  const closeButton = isAnyAdmin && (
    <Button
      variant="contained"
      size="large"
      onClick={() => setClosing(true)}
      data-testid="close-attendance-button"
    >
      {t("peladas.attendance.button.close_list", "Fechar lista e montar times")}
    </Button>
  );
  const date = pelada.scheduled_at ? new Date(pelada.scheduled_at) : null;

  return (
    <>
      <PeladaTabsBar
        peladaId={peladaId}
        orgId={orgId}
        orgName={pelada.organization_name}
        dateStr={date?.toLocaleDateString(t("common.locale_code", "pt-BR"), {
          day: "2-digit",
          month: "2-digit",
        })}
        active="attendance"
        confirmedCount={confirmed.length}
        isPeladaOpen
      />
      <Container
        sx={{ pb: { xs: 4, md: 8 } }}
        data-testid="attendance-list-container"
      >
        <PageHeader
          underNav
          title={t("peladas.attendance.title", "Lista de presença")}
          actions={!isPhone && closeButton}
        />
        {error && (
          <Alert severity="error" onClose={clearError} sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: hasSide ? "minmax(0, 1fr) 340px" : "minmax(0, 1fr)",
            },
            gap: { xs: 3, md: 4 },
            alignItems: "start",
          }}
        >
          <Box sx={{ display: "grid", gap: 3, minWidth: 0 }}>
            <PeladaPitchCard
              pelada={{ ...pelada, confirmed_count: confirmed.length }}
              title={pelada.organization_name ?? ""}
              status={t("peladas.attendance.open_status", "Lista aberta")}
            >
              {currentPlayerAsPlayer && (
                <OwnAnswer
                  status={ownStatus}
                  disabled={isUpdatingSelf}
                  onAnswer={(status) => void handleUpdateAttendance(status)}
                />
              )}
            </PeladaPitchCard>

            <Box sx={{ minWidth: 0 }}>
              <ChoiceBar
                label={t("peladas.attendance.title", "Lista de presença")}
                value={list}
                onChange={setList}
                options={(
                  ["confirmed", "waitlist", "pending", "declined"] as const
                ).map((key) => ({
                  key,
                  label: `${labels[key]} ${lists[key].length}`,
                  testId: `attendance-tab-${key}`,
                }))}
              />
              <Section
                flush
                title={labels[list]}
                description={
                  list === "confirmed" && confirmed.length > 0
                    ? t("peladas.attendance.goalkeepers", {
                        count: goalkeepers,
                        defaultValue: "{{count}} goleiros na lista",
                      })
                    : undefined
                }
                action={
                  list === "confirmed" && confirmed.length > 0 ? (
                    <Button
                      onClick={triggerCopy}
                      startIcon={copied ? <CheckIcon /> : <ContentCopyIcon />}
                      data-testid="copy-players-button"
                      sx={{ flexShrink: 0 }}
                    >
                      {copied
                        ? t("common.copied")
                        : t("peladas.attendance.copy_list", "Copiar lista")}
                    </Button>
                  ) : undefined
                }
                sx={{ mt: 2 }}
              >
                {players.length === 0 ? (
                  <EmptyState title={emptyMessages[list]} />
                ) : (
                  <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
                    {players.map((player, index) => (
                      <AttendanceRow
                        key={player.id}
                        player={player}
                        list={list}
                        order={index + 1}
                        isSelf={player.id === currentPlayerAsPlayer?.id}
                        isAdmin={isAnyAdmin}
                        isPaid={paidPlayerIds.has(player.id)}
                        disabled={updatingPlayers.has(player.id)}
                        onMove={(status) =>
                          void handleUpdateAttendance(status, player.id)
                        }
                        onMarkPaid={() => void handleMarkPaid(player.id)}
                        onReversePayment={() => setRefund(player)}
                      />
                    ))}
                  </Box>
                )}
              </Section>
            </Box>
          </Box>

          {hasSide && (
            <Box sx={{ display: "grid", gap: 3, minWidth: 0 }}>
              {hasFees && (
                <DailyFeesSection
                  summary={fees}
                  orgName={pelada.organization_name ?? ""}
                  currency={organizationFinance?.currency}
                />
              )}
              {pending.length > 0 && (
                <PendingReminderSection
                  pelada={pelada}
                  pending={pending}
                  onSend={
                    isAnyAdmin && pelada.waha_enabled
                      ? handleSendAttendanceReminder
                      : undefined
                  }
                />
              )}
            </Box>
          )}
        </Box>

        {closeButton && isPhone && <ActionBar>{closeButton}</ActionBar>}
      </Container>

      <Dialog
        open={closing}
        onClose={() => setClosing(false)}
        aria-labelledby="close-attendance-title"
      >
        <DialogTitle id="close-attendance-title">
          {t("peladas.attendance.dialog.close_title")}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t("peladas.attendance.dialog.close_summary", {
              count: confirmed.length,
              defaultValue:
                "{{count}} confirmados entram no sorteio. Depois disso ninguém mais muda a própria resposta.",
            })}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClosing(false)}>
            {t("peladas.attendance.dialog.cancel")}
          </Button>
          <Button
            variant="contained"
            autoFocus
            onClick={() => {
              setClosing(false);
              void handleCloseAttendance();
            }}
            data-testid="confirm-close-attendance-button"
          >
            {t("peladas.attendance.dialog.confirm")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(refund)}
        onClose={() => setRefund(null)}
        aria-labelledby="refund-title"
      >
        <DialogTitle id="refund-title">
          {t("peladas.attendance.refund.title", "Estornar esta diária?")}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t("peladas.attendance.refund.body", {
              name: refund?.user?.name,
              defaultValue:
                "O pagamento de {{name}} sai do caixa do grupo e a diária volta a ficar em aberto.",
            })}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRefund(null)}>
            {t("peladas.attendance.dialog.cancel")}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              if (refund) void handleReversePayment(refund.id);
              setRefund(null);
            }}
            data-testid="confirm-refund-button"
          >
            {t("peladas.attendance.refund.confirm", "Estornar pagamento")}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
