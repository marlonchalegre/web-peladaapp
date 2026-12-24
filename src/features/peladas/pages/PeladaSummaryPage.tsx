import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/Loading";
import Section from "../../../shared/components/layout/Section";
import PeladaWizardLayout from "../components/PeladaWizardLayout";
import { api } from "../../../shared/api/client";
import {
  createApi,
  type Pelada,
  type PeladaFormat,
} from "../../../shared/api/endpoints";
import type {
  PeladaFullDetailsResponse,
  PlannedMatch,
} from "../../../shared/api/types";
import { redirectByPeladaStatus } from "../utils/peladaNavigation";
import { getFormatLabel, getMinTeamsForFormat } from "../utils/formatUtils";

const endpoints = createApi(api);

type SummaryTeam = PeladaFullDetailsResponse["teams"][number];

export default function PeladaSummaryPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const peladaId = id!;
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pelada, setPelada] = useState<Pelada | null>(null);
  const [teams, setTeams] = useState<SummaryTeam[]>([]);
  const [plan, setPlan] = useState<PlannedMatch[]>([]);

  const fetchSummary = useCallback(async () => {
    try {
      setLoading(true);
      const data = await endpoints.getPeladaFullDetails(peladaId);
      if (
        redirectByPeladaStatus(
          peladaId,
          data.pelada.status,
          navigate,
          location.pathname,
        )
      ) {
        return;
      }
      if (data.pelada.is_admin === false) {
        navigate(`/peladas/${peladaId}`);
        return;
      }

      setPelada(data.pelada);
      setTeams(data.teams);

      if (data.pelada.has_schedule_plan) {
        const savedPlan = await endpoints.getSchedulePlan(peladaId);
        setPlan(savedPlan);
      } else {
        setPlan([]);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t("peladas.detail.error.load_failed");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [peladaId, navigate, location.pathname, t]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const format = (pelada?.format || "round_robin") as PeladaFormat;
  const isWso = format === "winner_stays_on";
  const matchesPerTeam = pelada?.format_config?.matches_per_team || 2;
  const minTeams = getMinTeamsForFormat(format);
  const missingPlan = !isWso && plan.length === 0;
  const canStart = teams.length >= minTeams && !missingPlan;

  const teamNameById = useMemo(
    () => new Map(teams.map((tm) => [tm.id, tm.name])),
    [teams],
  );
  const getTeamName = (teamId: string) => teamNameById.get(teamId) || teamId;

  const handleStartPelada = async () => {
    if (starting || !canStart) return;
    try {
      setStarting(true);
      setError(null);
      await endpoints.beginPelada(
        peladaId,
        isWso ? undefined : matchesPerTeam,
        isWso
          ? {
              format,
              format_config: pelada?.format_config || {},
            }
          : undefined,
      );
      navigate(`/peladas/${peladaId}/matches`);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t("peladas.detail.error.start_failed");
      setError(message);
    } finally {
      setStarting(false);
    }
  };

  if (loading) return <Loading />;

  const wsoOpeningMatch =
    plan[0] ||
    (teams.length >= 2 ? { home: teams[0].id, away: teams[1].id } : null);

  const matches = isWso ? (wsoOpeningMatch ? [wsoOpeningMatch] : []) : plan;
  const base = `/peladas/${peladaId}`;

  return (
    <PeladaWizardLayout
      peladaId={peladaId}
      activeStep={3}
      title={t("peladas.wizard.summary.page_title")}
      titleTestId="pelada-summary-page-title"
      backTo={`${base}/build-schedule`}
      error={error}
      onDismissError={() => setError(null)}
      actions={
        <Button
          variant="contained"
          onClick={handleStartPelada}
          disabled={starting || !canStart}
          data-testid="start-pelada-button"
        >
          {starting
            ? t("common.actions.starting", "Iniciando...")
            : t("peladas.wizard.summary.start")}
        </Button>
      }
    >
      <Stack spacing={3} data-testid="pelada-summary-card">
        {missingPlan && (
          <Alert
            severity="warning"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => navigate(`${base}/build-schedule`)}
              >
                {t("peladas.wizard.summary.go_to_schedule")}
              </Button>
            }
          >
            {t("peladas.wizard.summary.missing_plan")}
          </Alert>
        )}

        <Section title={t("peladas.wizard.step_format")}>
          <Typography sx={{ fontWeight: 700 }}>
            {getFormatLabel(format, t)}
          </Typography>
          {!isWso && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t("peladas.detail.schedule.per_team_option", {
                count: matchesPerTeam,
                total: plan.length,
              })}
            </Typography>
          )}
        </Section>

        <Section
          title={t("peladas.wizard.summary.teams_section", {
            count: teams.length,
          })}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                sm: "repeat(3, minmax(0, 1fr))",
              },
              gap: 3,
            }}
          >
            {teams.map((team) => (
              <Box key={team.id} sx={{ minWidth: 0 }}>
                <Typography component="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {team.name}
                </Typography>
                {(team.players || []).map((player) => (
                  <Typography
                    key={player.id}
                    variant="body2"
                    sx={{ color: "text.secondary", overflowWrap: "anywhere" }}
                  >
                    {player.user?.name ||
                      player.user_name ||
                      t("common.player", "Jogador")}
                    {player.is_goalkeeper
                      ? ` (${t("peladas.wizard.summary.goalkeeper")})`
                      : ""}
                  </Typography>
                ))}
              </Box>
            ))}
          </Box>
        </Section>

        {matches.length > 0 && (
          <Section
            flush
            title={t("peladas.wizard.summary.schedule_section")}
            description={
              isWso ? t("peladas.wizard.summary.wso_first_match") : undefined
            }
          >
            <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
              {matches.map((match, index) => (
                <Box
                  component="li"
                  key={`${match.home}-${match.away}-${index}`}
                  sx={{
                    display: "flex",
                    gap: 1.5,
                    px: 2,
                    py: 1.25,
                    borderTop: index === 0 ? 0 : "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Typography
                    sx={{
                      width: 24,
                      fontWeight: 800,
                      fontStretch: "75%",
                      color: "text.secondary",
                    }}
                  >
                    {index + 1}
                  </Typography>
                  <Typography sx={{ fontWeight: 600 }}>
                    {getTeamName(match.home)} × {getTeamName(match.away)}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Section>
        )}
      </Stack>
    </PeladaWizardLayout>
  );
}
