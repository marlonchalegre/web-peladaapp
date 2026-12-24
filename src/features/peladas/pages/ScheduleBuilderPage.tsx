import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/Loading";
import Section from "../../../shared/components/layout/Section";
import PeladaWizardLayout from "../components/PeladaWizardLayout";
import ScheduleMatchRow from "../components/ScheduleMatchRow";
import { redirectByPeladaStatus } from "../utils/peladaNavigation";
import { getMinTeamsForFormat } from "../utils/formatUtils";
import { api } from "../../../shared/api/client";
import {
  createApi,
  type Team,
  type PeladaFormat,
  type PeladaFormatConfig,
} from "../../../shared/api/endpoints";
import {
  DEFAULT_PELADA_FORMAT_CONFIG,
  type PlannedMatch,
} from "../../../shared/api/types";

const endpoints = createApi(api);

export default function ScheduleBuilderPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const peladaId = id!;
  const navigate = useNavigate();
  const location = useLocation();
  const previewRequestIdRef = useRef(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<PlannedMatch[]>([]);
  const [matchesPerTeam, setMatchesPerTeam] = useState<number>(2);
  const [format, setFormat] = useState<PeladaFormat>("round_robin");
  const [formatConfig, setFormatConfig] = useState<PeladaFormatConfig>(
    DEFAULT_PELADA_FORMAT_CONFIG,
  );

  const fetchInitialData = useCallback(async () => {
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
      setTeams(data.teams);

      const savedFormat = (data.pelada.format as PeladaFormat) || "round_robin";
      setFormat(savedFormat);
      const savedConfig = data.pelada.format_config || {};
      setFormatConfig((prev) => ({ ...prev, ...savedConfig }));

      const currentMatchesPerTeam =
        savedConfig.matches_per_team ||
        (!data.pelada.has_schedule_plan
          ? data.pelada.org_default_format_config?.matches_per_team
          : undefined) ||
        2;
      setMatchesPerTeam(currentMatchesPerTeam);

      if (data.teams.length >= 2) {
        if (savedFormat === "winner_stays_on") {
          setMatches([
            {
              home: data.teams[0].id,
              away: data.teams[1].id,
              stage: "regular",
            },
          ]);
        } else if (data.pelada.has_schedule_plan) {
          const plan = await endpoints.getSchedulePlan(peladaId);
          setMatches(plan);
          if (!savedConfig.matches_per_team) {
            const calculated = Math.round(
              (plan.length * 2) / data.teams.length,
            );
            if (Number.isFinite(calculated) && calculated >= 1) {
              setMatchesPerTeam(calculated);
            }
          }
        } else {
          // Fetch algorithmic default
          const preview = await endpoints.getSchedulePreview(
            peladaId,
            currentMatchesPerTeam,
            savedFormat,
          );
          setMatches(preview.matches);
        }
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t("peladas.detail.schedule.error.load_failed");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [peladaId, navigate, location.pathname, t]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const handleFetchOptions = async (newVal?: number) => {
    const val = newVal ?? matchesPerTeam;
    if (teams.length < 2) return;
    const requestId = ++previewRequestIdRef.current;
    try {
      setLoading(true);
      const preview = await endpoints.getSchedulePreview(peladaId, val, format);
      if (requestId === previewRequestIdRef.current) {
        setMatches(preview.matches);
      }
    } catch (err: unknown) {
      if (requestId === previewRequestIdRef.current) {
        const message =
          err instanceof Error
            ? err.message
            : t("peladas.detail.schedule.error.preview_failed");
        setError(message);
      }
    } finally {
      if (requestId === previewRequestIdRef.current) {
        setLoading(false);
      }
    }
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newMatches = [...matches];
    const temp = newMatches[index];
    newMatches[index] = newMatches[index - 1];
    newMatches[index - 1] = temp;
    setMatches(newMatches);
  };

  const handleMoveDown = (index: number) => {
    if (index === matches.length - 1) return;
    const newMatches = [...matches];
    const temp = newMatches[index];
    newMatches[index] = newMatches[index + 1];
    newMatches[index + 1] = temp;
    setMatches(newMatches);
  };

  const handleSwap = (index: number) => {
    const newMatches = [...matches];
    const m = newMatches[index];
    newMatches[index] = { ...m, home: m.away, away: m.home };
    setMatches(newMatches);
  };

  const handleUpdateMatch = (
    index: number,
    field: "home" | "away",
    teamId: string,
  ) => {
    const newMatches = [...matches];
    newMatches[index] = { ...newMatches[index], [field]: teamId };
    setMatches(newMatches);
  };

  const handleRemoveMatch = (index: number) => {
    const newMatches = matches.filter((_, i) => i !== index);
    setMatches(newMatches);
  };

  const saveCurrentSchedulePlan = async () => {
    const matchesToSave =
      format === "winner_stays_on" ? matches.slice(0, 1) : matches;
    await endpoints.saveSchedulePlan(peladaId, matchesToSave, {
      format,
      format_config: {
        ...formatConfig,
        matches_per_team: matchesPerTeam,
      },
    });
  };

  const hasSameTeamMatches = () => matches.some((m) => m.home === m.away);

  const handleSave = async () => {
    if (loading || saving) return;
    if (hasSameTeamMatches()) {
      setError(t("peladas.detail.schedule.error.same_team"));
      return;
    }

    try {
      setSaving(true);
      await saveCurrentSchedulePlan();
      navigate(`/peladas/${peladaId}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t("peladas.detail.schedule.error.save_failed");
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleNextToSummary = async () => {
    if (loading || saving) return;
    if (hasSameTeamMatches()) {
      setError(t("peladas.detail.schedule.error.same_team"));
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await saveCurrentSchedulePlan();
      navigate(`/peladas/${peladaId}/summary`);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t("peladas.detail.schedule.error.save_failed");
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const isScheduleValid =
    teams.length >= getMinTeamsForFormat(format) &&
    (format === "winner_stays_on"
      ? matches.length >= 1 && matches[0].home !== matches[0].away
      : matches.length > 0 && matches.every((m) => m.home !== m.away));

  if (loading && teams.length === 0) return <Loading />;

  const isWinnerStaysOn = format === "winner_stays_on";
  const isChampionship =
    format === "championship_final" || format === "championship_semis_final";
  const visibleMatches = isWinnerStaysOn ? matches.slice(0, 1) : matches;
  const matchesPerTeamLabel = isChampionship
    ? t("peladas.formats.group_matches_per_team_label")
    : t("peladas.detail.schedule.matches_per_team_label");

  const waitingTeams = teams.filter(
    (team) => team.id !== matches[0]?.home && team.id !== matches[0]?.away,
  );

  const knockout: { stage: string; pairing: string }[] = [];
  if (format === "championship_semis_final") {
    knockout.push(
      {
        stage: t("peladas.stages.semifinal_1"),
        pairing: t("peladas.formats.championship.pairing", {
          home: 1,
          away: 4,
        }),
      },
      {
        stage: t("peladas.stages.semifinal_2"),
        pairing: t("peladas.formats.championship.pairing", {
          home: 2,
          away: 3,
        }),
      },
    );
    if (formatConfig.include_third_place) {
      knockout.push({
        stage: t("peladas.stages.third_place"),
        pairing: t("peladas.formats.championship.semis_losers"),
      });
    }
  }
  knockout.push({
    stage: t("peladas.stages.final"),
    pairing:
      format === "championship_semis_final"
        ? t("peladas.formats.championship.semis_winners")
        : t("peladas.formats.championship.pairing", { home: 1, away: 2 }),
  });

  return (
    <PeladaWizardLayout
      peladaId={peladaId}
      activeStep={2}
      title={t("peladas.wizard.next_schedule")}
      backTo={`/peladas/${peladaId}`}
      error={error}
      onDismissError={() => setError(null)}
      actions={
        <>
          {!isWinnerStaysOn && (
            <Button
              variant="outlined"
              onClick={handleSave}
              disabled={loading || saving || !isScheduleValid}
              data-testid="save-schedule-button"
            >
              {saving
                ? t("common.actions.saving", "Salvando...")
                : t("peladas.wizard.save_draft")}
            </Button>
          )}
          <Button
            variant="contained"
            onClick={handleNextToSummary}
            disabled={loading || saving || !isScheduleValid}
            data-testid="wizard-next-to-summary"
          >
            {t("peladas.wizard.next_summary_step")}
          </Button>
        </>
      }
    >
      <Stack spacing={3}>
        {teams.length < 2 && (
          <Alert severity="warning">
            {t("peladas.detail.schedule.warning.not_enough_teams")}
          </Alert>
        )}

        {isWinnerStaysOn ? (
          <Alert severity="info">
            {t("peladas.formats.wso.schedule_info")}
          </Alert>
        ) : (
          <FormControl fullWidth sx={{ maxWidth: { sm: 360 } }}>
            <InputLabel id="schedule-matches-per-team-label">
              {matchesPerTeamLabel}
            </InputLabel>
            <Select
              labelId="schedule-matches-per-team-label"
              value={matchesPerTeam}
              label={matchesPerTeamLabel}
              data-testid="matches-per-team-select"
              disabled={loading || teams.length < 2}
              onChange={(event) => {
                const value = Number(event.target.value);
                setMatchesPerTeam(value);
                handleFetchOptions(value);
              }}
            >
              {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((count) => (
                <MenuItem key={count} value={count}>
                  {t("peladas.detail.schedule.per_team_option", {
                    count,
                    total:
                      teams.length >= 2
                        ? Math.floor((teams.length * count) / 2)
                        : count,
                  })}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {visibleMatches.length > 0 && (
          <Section
            flush
            title={
              isWinnerStaysOn
                ? t("peladas.formats.wso.opening_match_title")
                : isChampionship
                  ? t("peladas.formats.championship.group_stage_title")
                  : t("peladas.detail.schedule.planned_matches")
            }
          >
            <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
              {visibleMatches.map((match, index) => (
                <ScheduleMatchRow
                  key={index}
                  match={match}
                  index={index}
                  isLast={index === visibleMatches.length - 1}
                  isFixed={isWinnerStaysOn}
                  teams={teams}
                  onChangeTeam={handleUpdateMatch}
                  onSwap={handleSwap}
                  onMoveUp={handleMoveUp}
                  onMoveDown={handleMoveDown}
                  onRemove={handleRemoveMatch}
                />
              ))}
            </Box>
          </Section>
        )}

        {isChampionship && (
          <Section
            title={t("peladas.formats.championship.knockout_preview_title")}
            description={t(
              "peladas.formats.championship.knockout_preview_desc",
            )}
            data-testid="championship-bracket-preview"
          >
            <Stack component="dl" spacing={1.5} sx={{ m: 0 }}>
              {knockout.map(({ stage, pairing }) => (
                <Box
                  key={stage}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  <Typography component="dt" sx={{ fontWeight: 700 }}>
                    {stage}
                  </Typography>
                  <Typography
                    component="dd"
                    sx={{ m: 0, color: "text.secondary", textAlign: "right" }}
                  >
                    {pairing}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Section>
        )}

        {isWinnerStaysOn && teams.length > 2 && (
          <Section
            title={t("peladas.formats.wso.initial_queue_title")}
            data-testid="winner-stays-on-queue-preview"
          >
            <Stack
              component="ol"
              spacing={1}
              sx={{ m: 0, pl: 2.5, "& li": { fontWeight: 600 } }}
            >
              {waitingTeams.map((team) => (
                <li key={team.id}>{team.name}</li>
              ))}
            </Stack>
          </Section>
        )}
      </Stack>
    </PeladaWizardLayout>
  );
}
