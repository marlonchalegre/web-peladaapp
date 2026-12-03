import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Alert,
  Stack,
  Chip,
  Grid,
  Divider,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/Loading";
import BreadcrumbNav from "../../../shared/components/BreadcrumbNav";
import PeladaWizardStepper from "../components/PeladaWizardStepper";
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

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ mb: 3 }}>
          <BreadcrumbNav
            items={[
              {
                label: t("common.organization"),
                path: `/organizations/${pelada?.organization_id}`,
              },
              {
                label: t("peladas.detail.title"),
                path: `/peladas/${peladaId}`,
              },
              { label: t("peladas.wizard.step_summary_title", "Resumo") },
            ]}
          />
          <Typography
            variant="h4"
            sx={{ mt: 1, fontWeight: "bold" }}
            data-testid="pelada-summary-page-title"
          >
            {t("peladas.wizard.summary.page_title", "Resumo e Confirmação")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t(
              "peladas.wizard.summary.page_subtitle",
              "Revise o formato, os times e as partidas antes de iniciar a pelada.",
            )}
          </Typography>
        </Box>

        <PeladaWizardStepper peladaId={peladaId} activeStep={3} />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {missingPlan && (
          <Alert
            severity="warning"
            sx={{ mb: 3 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => navigate(`/peladas/${peladaId}/build-schedule`)}
              >
                {t("peladas.wizard.summary.go_to_schedule", "Definir Partidas")}
              </Button>
            }
          >
            {t(
              "peladas.wizard.summary.missing_plan",
              "Nenhuma tabela de partidas salva. Volte ao passo 3 para gerar e salvar as partidas.",
            )}
          </Alert>
        )}

        <Stack spacing={3} data-testid="pelada-summary-card">
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
              {t(
                "peladas.wizard.summary.format_section",
                "1. Formato Escolhido",
              )}
            </Typography>
            <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
              <Chip
                label={getFormatLabel(format, t)}
                color="primary"
                variant="outlined"
              />
              {!isWso && (
                <Chip
                  label={`${t("peladas.wizard.summary.matches_per_team", "Jogos por time")}: ${matchesPerTeam}`}
                  variant="outlined"
                />
              )}
              {!isWso && (
                <Chip
                  label={`${t("peladas.wizard.summary.total_matches", "Total de partidas")}: ${plan.length}`}
                  variant="outlined"
                />
              )}
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
              {t("peladas.wizard.summary.teams_section", "2. Times")} (
              {teams.length})
            </Typography>
            <Grid container spacing={2}>
              {teams.map((team) => (
                <Grid key={team.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Paper
                    variant="outlined"
                    sx={{ p: 2, borderRadius: 2, height: "100%" }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 700, mb: 1 }}
                    >
                      {team.name}
                    </Typography>
                    <Stack spacing={0.5}>
                      {(team.players || []).map((p) => (
                        <Typography
                          key={p.id}
                          variant="body2"
                          color="text.secondary"
                        >
                          {p.user?.name ||
                            p.user_name ||
                            t("common.player", "Jogador")}
                          {p.is_goalkeeper ? " (GOL)" : ""}
                        </Typography>
                      ))}
                    </Stack>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Paper>

          <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.5 }}>
              {t("peladas.wizard.summary.schedule_section", "3. Partidas")}
            </Typography>
            {isWso ? (
              <Typography variant="body2" color="text.secondary">
                {wsoOpeningMatch
                  ? `${getTeamName(wsoOpeningMatch.home)} vs ${getTeamName(wsoOpeningMatch.away)} (${t("peladas.wizard.summary.wso_first_match", "1ª partida; próximas geradas automaticamente")})`
                  : t("peladas.detail.schedule.warning.not_enough_teams")}
              </Typography>
            ) : (
              <Stack spacing={1} divider={<Divider />}>
                {plan.map((m, idx) => (
                  <Stack
                    key={`${m.home}-${m.away}-${idx}`}
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: "center", py: 0.5 }}
                  >
                    <Chip
                      size="small"
                      label={`#${idx + 1}`}
                      variant="outlined"
                    />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {getTeamName(m.home)} vs {getTeamName(m.away)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            )}
          </Paper>
        </Stack>

        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={2}
          sx={{ mt: 4, justifyContent: "space-between", alignItems: "center" }}
        >
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(`/peladas/${peladaId}/build-schedule`)}
            disabled={starting}
            data-testid="wizard-back-to-schedule"
            sx={{ borderRadius: 3, px: 3, fontWeight: "bold" }}
          >
            {t("common.back", "Voltar")}
          </Button>

          <Button
            variant="contained"
            size="large"
            color="primary"
            startIcon={<PlayArrowIcon />}
            onClick={handleStartPelada}
            disabled={starting || !canStart}
            data-testid="start-pelada-button"
            sx={{
              borderRadius: 3,
              px: 5,
              py: 1.5,
              fontWeight: "bold",
              fontSize: "1.05rem",
              boxShadow: (theme) => theme.customShadows?.card,
            }}
          >
            {starting
              ? t("common.actions.starting", "Iniciando...")
              : t("peladas.admin.start.title", "Confirmar Início da Pelada")}
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}
