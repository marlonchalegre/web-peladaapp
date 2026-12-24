import { useEffect, useState, useCallback } from "react";
import { Link as RouterLink, useParams, useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import {
  Container,
  Alert,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { api } from "../../../shared/api/client";
import {
  createApi,
  type Pelada,
  type Organization,
  type OrganizationFeatureFlags,
  type OrganizationPlayerStats,
  type Player,
  type MonthlyWaitlistStatus,
  type PeladaHistoryEntry,
} from "../../../shared/api/endpoints";
import { useAuth } from "../../../app/providers/AuthContext";
import CreatePeladaDialog from "../components/agenda/CreatePeladaDialog";
import GroupAgenda from "../components/agenda/GroupAgenda";
import NextPeladaCard from "../components/agenda/NextPeladaCard";
import SeasonLeaders from "../components/agenda/SeasonLeaders";
import type { CreatePeladaPayload } from "../components/CreatePeladaForm";
import GroupTabsBar from "../components/GroupTabsBar";
import {
  averageAttendance,
  pickNextPelada,
  suggestNextDate,
} from "../utils/agenda";
import { ConfirmDeletePeladaDialog } from "../../admin/components/ConfirmDeletePeladaDialog";
import PrettyConfirmDialog from "../../../shared/components/PrettyConfirmDialog";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/Loading";
import EmptyState from "../../../shared/components/layout/EmptyState";
import PageHeader from "../../../shared/components/layout/PageHeader";
import Section from "../../../shared/components/layout/Section";
import StatStrip from "../../../shared/components/layout/StatStrip";
import { getLocalizedErrorMessage } from "../../../shared/utils/error-handler";

const endpoints = createApi(api);

export default function OrganizationDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const orgId = id!;
  const [org, setOrg] = useState<Organization | null>(null);
  const [peladas, setPeladas] = useState<Pelada[]>([]);
  const [historyByPelada, setHistoryByPelada] = useState<
    Record<string, PeladaHistoryEntry>
  >({});
  const [totalPeladas, setTotalPeladas] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [peladaToDelete, setPeladaToDelete] = useState<Pelada | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [featureFlags, setFeatureFlags] =
    useState<OrganizationFeatureFlags | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [memberStats, setMemberStats] = useState<OrganizationPlayerStats[]>([]);
  const [waitlistStatus, setWaitlistStatus] =
    useState<MonthlyWaitlistStatus | null>(null);
  const [orgWaitlistCount, setOrgWaitlistCount] = useState<number | null>(null);
  const [waitlistLoading, setWaitlistLoading] = useState(false);
  const [leaveWaitlistConfirmOpen, setLeaveWaitlistConfirmOpen] =
    useState(false);

  useEffect(() => {
    if (!orgId || !user) return;

    // Initial check from AuthContext
    const userIsAdmin = user.admin_orgs?.includes(orgId) ?? false;
    setIsAdmin(userIsAdmin);

    // Load org details
    endpoints
      .getOrganization(orgId)
      .then((o) => {
        setOrg(o);

        // Check if owner
        if (o.owner_id && user && String(o.owner_id) === String(user.id)) {
          setIsAdmin(true);
        } else {
          // Also check if user is in the admins list from backend
          endpoints.listAdminsByOrganization(orgId).then((admins) => {
            if (admins.some((a) => String(a.user_id) === String(user.id))) {
              setIsAdmin(true);
            } else {
              setIsAdmin(false);
            }
          });
        }
      })
      .catch((error: unknown) => {
        setLoadError(
          getLocalizedErrorMessage(
            error,
            t,
            "organizations.detail.error.load_failed",
          ),
        );
      });

    // Load feature flags
    endpoints
      .getOrgFeatureFlags(orgId)
      .then((ff) => {
        setFeatureFlags(ff);
      })
      .catch((err: unknown) => {
        console.error("Failed to load feature flags", err);
      });

    // Load player and waitlist status
    endpoints
      .listPlayersByOrg(orgId)
      .then((orgPlayers) => {
        setPlayers(orgPlayers);
        const me = orgPlayers.find(
          (p) => String(p.user_id) === String(user.id),
        );
        setCurrentPlayer(me || null);
        if (
          me &&
          me.member_type !== "mensalista" &&
          me.member_type !== "mensalista_temporario"
        ) {
          endpoints
            .getMonthlyWaitlistStatus(orgId)
            .then((status) => setWaitlistStatus(status))
            .catch((err) =>
              console.error("Failed to load waitlist status", err),
            );
        }
      })
      .catch((err) => {
        console.error("Failed to load org players", err);
      });
  }, [orgId, user, t]);

  const fetchPeladas = useCallback(async () => {
    if (!orgId) return;
    try {
      // The agenda always loads from the first page and grows via "ver mais".
      const response = await endpoints.listPeladasByOrg(orgId, 1, rowsPerPage);
      setPeladas(response.data);
      setTotalPeladas(response.total);
    } catch (error: unknown) {
      setError(
        getLocalizedErrorMessage(
          error,
          t,
          "organizations.detail.error.load_peladas_failed",
        ),
      );
    }
  }, [orgId, rowsPerPage, t]);

  useEffect(() => {
    const load = async () => {
      await fetchPeladas();
    };
    load();
  }, [fetchPeladas]);

  useEffect(() => {
    if (!orgId) return;
    let active = true;
    endpoints
      .getOrganizationHistory(orgId)
      .then((entries) => {
        if (!active) return;
        setHistoryByPelada(
          Object.fromEntries(entries.map((entry) => [entry.id, entry])),
        );
      })
      .catch(() => {
        if (active) setHistoryByPelada({});
      });
    return () => {
      active = false;
    };
  }, [orgId, peladas.length]);

  useEffect(() => {
    if (!orgId || isAdmin || featureFlags?.org_statistics === false) {
      setMemberStats([]);
      return;
    }
    let active = true;
    endpoints
      .getOrganizationStatistics(orgId, new Date().getFullYear())
      .then((data) => {
        if (active) setMemberStats(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setMemberStats([]);
      });
    return () => {
      active = false;
    };
  }, [orgId, isAdmin, featureFlags?.org_statistics]);

  useEffect(() => {
    if (!orgId || !isAdmin) {
      setOrgWaitlistCount(null);
      return;
    }
    let active = true;
    endpoints
      .listMonthlyWaitlist(orgId)
      .then((list) => {
        if (active) setOrgWaitlistCount(list.length);
      })
      .catch(() => {
        if (active) setOrgWaitlistCount(null);
      });
    return () => {
      active = false;
    };
  }, [orgId, isAdmin]);

  const handleLoadMore = () => {
    setRowsPerPage((prev) => prev + 10);
  };

  const confirmLeave = async () => {
    if (!orgId) return;
    setIsLeaving(true);
    try {
      await endpoints.leaveOrganization(orgId);
      navigate("/home");
    } catch (error: unknown) {
      setError(
        getLocalizedErrorMessage(
          error,
          t,
          "organizations.detail.error.leave_failed",
        ),
      );
      setLeaveDialogOpen(false);
    } finally {
      setIsLeaving(false);
    }
  };

  const handleJoinWaitlist = async () => {
    if (!orgId) return;
    setWaitlistLoading(true);
    try {
      await endpoints.joinMonthlyWaitlist(orgId);
      setWaitlistStatus({ in_queue: true });
    } catch (err: unknown) {
      setError(
        getLocalizedErrorMessage(
          err,
          t,
          "organizations.management.waitlist.error.action_failed",
        ),
      );
    } finally {
      setWaitlistLoading(false);
    }
  };

  const handleLeaveWaitlist = async () => {
    if (!orgId || !currentPlayer) return;
    setWaitlistLoading(true);
    try {
      await endpoints.leaveMonthlyWaitlist(orgId, currentPlayer.id);
      setWaitlistStatus({ in_queue: false });
      setLeaveWaitlistConfirmOpen(false);
    } catch (err: unknown) {
      setError(
        getLocalizedErrorMessage(
          err,
          t,
          "organizations.management.waitlist.error.action_failed",
        ),
      );
    } finally {
      setWaitlistLoading(false);
    }
  };

  const handleCreatePelada = async (payload: CreatePeladaPayload) => {
    try {
      const newPelada = await endpoints.createPelada(payload);
      navigate(`/peladas/${newPelada.id}/attendance`);
    } catch (error: unknown) {
      setCreateOpen(false);
      setError(
        getLocalizedErrorMessage(
          error,
          t,
          "organizations.detail.error.create_pelada_failed",
        ),
      );
    }
  };

  const groupsLink = (
    <Button component={RouterLink} to="/groups" variant="contained">
      {t("organizations.agenda.back_to_groups", "Ver meus grupos")}
    </Button>
  );
  if (loadError)
    return (
      <Container sx={{ pt: 4 }}>
        <EmptyState title={loadError} action={groupsLink} />
      </Container>
    );
  if (!org) return <Loading message={t("common.loading")} />;

  const nextPelada = pickNextPelada(peladas);
  const average = averageAttendance(Object.values(historyByPelada));
  const canCreate = isAdmin && !org.is_blocked;
  const createButton = canCreate && (
    <Button
      variant="contained"
      startIcon={<AddIcon />}
      onClick={() => setCreateOpen(true)}
      data-testid="open-create-pelada"
      data-analytics-id="open-create-pelada-btn"
    >
      {t("organizations.detail.create_pelada", "Criar pelada")}
    </Button>
  );
  const isMonthly =
    currentPlayer?.member_type === "mensalista" ||
    currentPlayer?.member_type === "mensalista_temporario";
  const role = isAdmin
    ? t("organizations.agenda.role_admin", "Você administra este grupo")
    : currentPlayer?.member_type
      ? t("organizations.agenda.role_member", "Você joga como {{type}}", {
          type: t(
            `common.member_types.${currentPlayer.member_type}`,
            currentPlayer.member_type,
          ).toLowerCase(),
        })
      : undefined;

  const stats = [
    {
      key: "peladas",
      label: t("organizations.agenda.stat_peladas", "Peladas"),
      value: totalPeladas,
    },
    ...(players
      ? [
          {
            key: "players",
            label: t("organizations.agenda.stat_players", "No elenco"),
            value: players.length,
          },
        ]
      : []),
    ...(average !== null
      ? [
          {
            key: "average",
            label: t("organizations.agenda.stat_average", "Presença média"),
            value: average,
          },
        ]
      : []),
  ];

  return (
    <>
      <GroupTabsBar
        orgId={orgId}
        orgName={org.name}
        active="agenda"
        isAdmin={isAdmin}
        featureFlags={featureFlags}
      />
      <Container sx={{ pb: { xs: 4, md: 8 } }}>
        <PageHeader
          underNav
          title={org.name}
          subtitle={role}
          actions={
            <>
              {createButton}
              {currentPlayer && !isAdmin && (
                <>
                  <IconButton
                    onClick={(event) => setMenuAnchor(event.currentTarget)}
                    aria-label={t(
                      "organizations.detail.mobile.org_options",
                      "Opções do grupo",
                    )}
                    aria-haspopup="menu"
                    aria-expanded={Boolean(menuAnchor)}
                    data-testid="org-menu-button"
                    sx={{ mr: -1 }}
                  >
                    <MoreVertIcon />
                  </IconButton>
                  <Menu
                    anchorEl={menuAnchor}
                    open={Boolean(menuAnchor)}
                    onClose={() => setMenuAnchor(null)}
                  >
                    <MenuItem
                      data-testid="leave-org-button"
                      data-analytics-id="leave-org-btn"
                      onClick={() => {
                        setMenuAnchor(null);
                        setLeaveDialogOpen(true);
                      }}
                      sx={{ color: "error.main" }}
                    >
                      {t("organizations.detail.button.leave", "Sair do grupo")}
                    </MenuItem>
                  </Menu>
                </>
              )}
            </>
          }
        />

        {org.is_blocked && (
          <Alert
            severity="warning"
            data-testid="org-blocked-banner"
            sx={{ mb: 2.5 }}
          >
            {t(
              "organizations.detail.blocked_warning",
              "O administrador do sistema bloqueou este grupo. Não dá para criar novas peladas.",
            )}
          </Alert>
        )}
        {error && (
          <Alert
            severity="error"
            onClose={() => setError(null)}
            sx={{ mb: 2.5 }}
          >
            {error}
          </Alert>
        )}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: "minmax(0, 1fr) 340px",
            },
            gap: { xs: 3, md: 4 },
            alignItems: "start",
          }}
        >
          <Box sx={{ display: "grid", gap: 3, minWidth: 0 }}>
            {nextPelada ? (
              <NextPeladaCard pelada={nextPelada} />
            ) : (
              <Section>
                <EmptyState
                  title={t(
                    "organizations.agenda.none_title",
                    "Nenhuma pelada marcada",
                  )}
                  description={
                    canCreate
                      ? t(
                          "organizations.agenda.none_admin",
                          "Crie a próxima e a lista de presença abre na hora.",
                        )
                      : t(
                          "organizations.agenda.none_member",
                          "Quando a próxima for criada, ela aparece aqui.",
                        )
                  }
                />
              </Section>
            )}
            <GroupAgenda
              peladas={peladas}
              nextId={nextPelada?.id}
              total={totalPeladas}
              historyByPelada={historyByPelada}
              onDelete={
                isAdmin
                  ? (pelada) => {
                      setPeladaToDelete(pelada);
                      setDeleteDialogOpen(true);
                    }
                  : undefined
              }
              onLoadMore={handleLoadMore}
            />
          </Box>

          <Box sx={{ display: "grid", gap: 3, minWidth: 0 }}>
            <Section
              flush
              title={t(
                "organizations.agenda.numbers_title",
                "O grupo em números",
              )}
            >
              <StatStrip items={stats} />
              {orgWaitlistCount !== null && (
                <Box
                  component={RouterLink}
                  to={`/organizations/${orgId}/management?tab=waitlist`}
                  data-testid="org-waitlist-link"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                    minHeight: 48,
                    px: 1.5,
                    borderTop: "1px solid",
                    borderColor: "divider",
                    color: "text.primary",
                    textDecoration: "none",
                    "&:hover": { bgcolor: "action.hover" },
                    "&:focus-visible": { outlineOffset: "-2px" },
                  }}
                >
                  <span>
                    {t(
                      "organizations.agenda.waitlist_link",
                      "Fila para mensalista",
                    )}
                  </span>
                  <strong>{orgWaitlistCount}</strong>
                </Box>
              )}
            </Section>

            {!isAdmin && (
              <SeasonLeaders
                orgId={orgId}
                stats={memberStats}
                userId={user?.id}
              />
            )}

            {currentPlayer && !isMonthly && waitlistStatus && (
              <Section
                title={t(
                  "organizations.agenda.monthly_title",
                  "Virar mensalista",
                )}
              >
                {waitlistStatus.in_queue ? (
                  <>
                    <Typography data-testid="waitlist-in-queue-badge">
                      {t("organizations.detail.waitlist.in_queue_badge")}
                    </Typography>
                    <Button
                      variant="outlined"
                      disabled={waitlistLoading}
                      onClick={() => setLeaveWaitlistConfirmOpen(true)}
                      data-testid="leave-waitlist-button"
                      sx={{ mt: 1.5 }}
                    >
                      {t("organizations.detail.waitlist.leave_button")}
                    </Button>
                  </>
                ) : (
                  <>
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      {t(
                        "organizations.agenda.monthly_desc",
                        "Mensalistas têm prioridade na lista. Entre na fila e a administração chama quando abrir vaga.",
                      )}
                    </Typography>
                    <Button
                      variant="outlined"
                      disabled={waitlistLoading}
                      onClick={handleJoinWaitlist}
                      data-testid="join-waitlist-button"
                      sx={{ mt: 1.5 }}
                    >
                      {t("organizations.detail.waitlist.candidate_button")}
                    </Button>
                  </>
                )}
              </Section>
            )}
          </Box>
        </Box>
      </Container>

      {canCreate && (
        <CreatePeladaDialog
          open={createOpen}
          org={org}
          defaultDate={suggestNextDate(peladas)}
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreatePelada}
        />
      )}

      <Dialog
        open={leaveDialogOpen}
        onClose={() => !isLeaving && setLeaveDialogOpen(false)}
      >
        <DialogTitle>
          {t("organizations.detail.leave_dialog.title", "Sair da Organização")}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t(
              "organizations.detail.leave_dialog.content",
              "Tem certeza que deseja sair desta organização? Você perderá o acesso às peladas e estatísticas desta organização.",
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setLeaveDialogOpen(false)}
            disabled={isLeaving}
            color="inherit"
          >
            {t("common.actions.cancel", "Cancelar")}
          </Button>
          <Button
            onClick={confirmLeave}
            disabled={isLeaving}
            color="error"
            variant="contained"
            autoFocus
            data-testid="confirm-leave-org-button"
            data-analytics-id="confirm-leave-org-btn"
          >
            {isLeaving
              ? t("common.loading", "Carregando...")
              : t("common.actions.confirm", "Confirmar")}
          </Button>
        </DialogActions>
      </Dialog>

      {peladaToDelete && (
        <ConfirmDeletePeladaDialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          pelada={peladaToDelete}
          loading={isDeleting}
          onConfirm={async () => {
            if (!peladaToDelete.id) return;
            setIsDeleting(true);
            try {
              await endpoints.deletePelada(peladaToDelete.id);
              setDeleteDialogOpen(false);
              fetchPeladas();
            } catch (error: unknown) {
              setDeleteDialogOpen(false);
              setError(
                getLocalizedErrorMessage(
                  error,
                  t,
                  "organizations.detail.error.delete_pelada_failed",
                ),
              );
            } finally {
              setIsDeleting(false);
            }
          }}
        />
      )}

      <PrettyConfirmDialog
        open={leaveWaitlistConfirmOpen}
        title={t("organizations.detail.waitlist.leave_confirm_title")}
        description={t("organizations.detail.waitlist.leave_confirm_message")}
        confirmLabel={t("organizations.detail.waitlist.leave_button")}
        severity="error"
        onConfirm={handleLeaveWaitlist}
        onClose={() => setLeaveWaitlistConfirmOpen(false)}
      />
    </>
  );
}
