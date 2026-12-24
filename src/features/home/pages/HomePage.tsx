import { useEffect, useState } from "react";
import { Alert, Box, Button, Container, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../app/providers/AuthContext";
import { Loading } from "../../../shared/components/Loading";
import Section from "../../../shared/components/layout/Section";
import ReviewInvite from "../../review/components/ReviewInvite";
import StatStrip from "../../../shared/components/layout/StatStrip";
import { useHomeDashboard } from "../hooks/useHomeDashboard";
import ActiveMatchesCarousel from "../components/ActiveMatchesCarousel";
import CreateOrganizationDialog from "../components/CreateOrganizationDialog";
import OrganizationsList from "../components/OrganizationsList";
import PeladasList from "../components/PeladasList";
import PendingInvitations from "../components/PendingInvitations";

const columnSx = {
  display: { xs: "contents", md: "flex" },
  flexDirection: "column",
  gap: 4,
  minWidth: 0,
} as const;

export default function HomePage() {
  const { user, refreshUser } = useAuth();
  const { hash } = useLocation();
  const { t } = useTranslation();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  useEffect(() => {
    refreshUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const {
    loading,
    error,
    adminOrgs,
    memberOrgs,
    pendingInvitations,
    peladas,
    peladasPage,
    peladasTotalPages,
    handlePeladaPageChange,
    acceptInvitation,
    createOrganization,
    updateAttendance,
  } = useHomeDashboard();

  useEffect(() => {
    const id = hash.replace("#", "");
    if (!id || loading) return;
    const timeout = window.setTimeout(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timeout);
  }, [hash, loading]);

  if (!user) return <Loading message={t("common.loading")} />;

  const stats = user.stats;
  const streak = stats?.current_streak ?? 0;

  return (
    <Container sx={{ pt: { xs: 1, md: 4 }, pb: { xs: 3, md: 6 } }}>
      <Box sx={{ mb: { xs: 1.5, md: 3 } }}>
        <Typography variant="h1" data-testid="welcome-message">
          {t("home.welcome.prefix", "Fala, ")}
          {user.name.split(" ")[0]}
        </Typography>
        <Typography
          sx={{
            color: "text.secondary",
            mt: 0.25,
            "&::first-letter": { textTransform: "uppercase" },
          }}
        >
          {new Date().toLocaleDateString(t("common.locale_code", "pt-BR"), {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </Typography>
      </Box>

      {user.is_blocked && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {t(
            "home.blocked_message",
            "Sua conta está bloqueada. Você não pode participar de peladas ou ver estatísticas, mas pode acessar seu perfil.",
          )}
        </Alert>
      )}
      {error && !user.is_blocked && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Loading message={t("common.loading")} />
      ) : user.is_blocked ? null : (
        /* Two independent columns on desktop. On phones both dissolve into one
           list, where `order` interleaves them by what the player needs first. */
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: "minmax(0, 1fr) 360px",
            },
            columnGap: 4,
            rowGap: 3.5,
            alignItems: "start",
          }}
        >
          <Box sx={columnSx}>
            {pendingInvitations.length > 0 && (
              <Box sx={{ order: 1 }}>
                <PendingInvitations
                  invitations={pendingInvitations}
                  onAccept={acceptInvitation}
                />
              </Box>
            )}
            <Box sx={{ order: 2, "&:empty": { display: "none" } }}>
              <ActiveMatchesCarousel
                peladas={peladas}
                onUpdateAttendance={updateAttendance}
              />
            </Box>
            <Box sx={{ order: 2, "&:empty": { display: "none" } }}>
              <ReviewInvite />
            </Box>
            <Box sx={{ order: { xs: 4, md: 3 } }}>
              <PeladasList
                peladas={peladas}
                page={peladasPage}
                totalPages={peladasTotalPages}
                onPageChange={handlePeladaPageChange}
              />
            </Box>
          </Box>

          <Box sx={columnSx}>
            <Section
              id="meus-grupos"
              title={t("home.sections.my_organizations", "Meus grupos")}
              flush
              sx={{ order: { xs: 3, md: 1 } }}
              action={
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => setCreateDialogOpen(true)}
                  data-testid="create-org-open-dialog"
                  data-analytics-id="create-org-open-btn"
                  sx={{ mr: -1.5, flexShrink: 0 }}
                >
                  {t("home.actions.create_organization", "Criar grupo")}
                </Button>
              }
            >
              <OrganizationsList
                adminOrgs={adminOrgs}
                memberOrgs={memberOrgs}
              />
            </Section>

            <Section
              title={t("home.season.title", "Sua temporada {{year}}", {
                year: new Date().getFullYear(),
              })}
              flush
              sx={{ order: { xs: 5, md: 2 } }}
              action={
                <Button
                  component={RouterLink}
                  to="/profile"
                  size="small"
                  sx={{ mr: -1.5, flexShrink: 0 }}
                >
                  {t("home.stats.my_profile", "Ver ficha")}
                </Button>
              }
            >
              <StatStrip
                items={[
                  {
                    key: "matches",
                    label: t("home.stats.matches_short", "Jogos"),
                    value: stats?.matches ?? 0,
                    testId: "home-stats-matches",
                  },
                  {
                    key: "goals",
                    label: t("home.stats.goals_short", "Gols"),
                    value: stats?.goals ?? 0,
                    testId: "home-stats-goals",
                  },
                  {
                    key: "assists",
                    label: t("home.stats.assists_short", "Assist."),
                    value: stats?.assists ?? 0,
                    testId: "home-stats-assists",
                  },
                  ...(stats?.attendance_rate == null
                    ? []
                    : [
                        {
                          key: "attendance",
                          label: t("home.stats.attendance", "Presença"),
                          value: `${Math.round(stats.attendance_rate)}%`,
                        },
                      ]),
                ]}
              />
              {streak > 1 && (
                <Typography
                  variant="body2"
                  sx={{
                    px: 1.5,
                    py: 1.25,
                    borderTop: "1px solid",
                    borderColor: "divider",
                    color: "text.secondary",
                  }}
                >
                  {t(
                    "home.stats.streak",
                    "{{count}} jogos seguidos sem faltar",
                    { count: streak },
                  )}
                </Typography>
              )}
            </Section>
          </Box>
        </Box>
      )}

      <CreateOrganizationDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreate={createOrganization}
        allowOrgCreation={user.allow_org_creation === true}
      />
    </Container>
  );
}
