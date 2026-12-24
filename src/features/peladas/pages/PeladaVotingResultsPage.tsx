import { useEffect, useMemo, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import { Alert, Button, Box, Container, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { api, ApiError } from "../../../shared/api/client";
import { type VotingResults, createApi } from "../../../shared/api/endpoints";
import { Loading } from "../../../shared/components/Loading";
import EmptyState from "../../../shared/components/layout/EmptyState";
import PageHeader from "../../../shared/components/layout/PageHeader";
import Section from "../../../shared/components/layout/Section";
import PeladaTabsBar from "../components/PeladaTabsBar";
import ResultsHero, { type RatedPlayer } from "./voting/ResultsHero";
import ResultsLeaders from "./voting/ResultsLeaders";
import ResultsRanking from "./voting/ResultsRanking";
import VoterStatusGroups from "./voting/VoterStatusGroups";

const endpoints = createApi(api);

interface GroupRef {
  id: string;
  name?: string;
}

export default function PeladaVotingResultsPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const peladaId = id!;

  const [results, setResults] = useState<VotingResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRestricted, setIsRestricted] = useState(false);
  const [group, setGroup] = useState<GroupRef | null>(null);

  useEffect(() => {
    if (!peladaId) return;

    const loadGroup = async () => {
      try {
        const { pelada } = await endpoints.getPeladaFullDetails(peladaId);
        if (pelada) {
          setGroup({
            id: pelada.organization_id,
            name: pelada.organization_name || undefined,
          });
        }
      } catch (e) {
        console.error("Failed to load the group of a restricted pelada:", e);
      }
    };

    const loadData = async () => {
      try {
        setLoading(true);
        const data = await endpoints.getVotingResults(peladaId);
        setResults(data);
        setIsRestricted(false);
        if (data.organization_id) {
          setGroup({
            id: data.organization_id,
            name: data.organization_name || undefined,
          });
        }
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 403) {
          setIsRestricted(true);
          setError(null);
          await loadGroup();
        } else if (err instanceof ApiError && err.status === 400) {
          setError(t("peladas.voting.results.error.still_voting"));
        } else {
          setError(
            err instanceof Error
              ? err.message
              : t("peladas.voting.results.error.load_failed"),
          );
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [peladaId, t]);

  const { rated, unrated } = useMemo(() => {
    const players = results?.mvp ?? [];
    return {
      rated: players.filter(
        (player): player is RatedPlayer => player.average_stars != null,
      ),
      unrated: players.filter((player) => player.average_stars == null),
    };
  }, [results]);

  if (loading) {
    return <Loading message={t("common.loading")} />;
  }

  const matchesButton = (
    <Button
      variant="contained"
      component={RouterLink}
      to={`/peladas/${peladaId}/matches`}
    >
      {t("peladas.detail.button.view_matches")}
    </Button>
  );

  return (
    <Box>
      <PeladaTabsBar
        peladaId={peladaId}
        orgId={group?.id}
        orgName={group?.name}
        status="closed"
        active="voting"
      />
      <Container maxWidth="lg" sx={{ pb: 4 }}>
        <PageHeader
          underNav
          title={t("peladas.voting.results.hero_title")}
          subtitle={
            results
              ? t("peladas.voting.results.participation_summary", {
                  voted: results.total_voted,
                  total: results.total_eligible,
                })
              : undefined
          }
        />

        {isRestricted && (
          <Section>
            <EmptyState
              title={t("peladas.voting.results.restricted_title")}
              description={t("peladas.voting.results.error.not_voted")}
              action={
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  sx={{ justifyContent: "center" }}
                >
                  {matchesButton}
                  <Button
                    variant="outlined"
                    component={RouterLink}
                    to={group ? `/organizations/${group.id}` : "/home"}
                  >
                    {group ? t("common.back_to_org") : t("common.back_to_home")}
                  </Button>
                </Stack>
              }
            />
          </Section>
        )}

        {!isRestricted && (error || !results) && (
          <>
            <Alert severity="info" sx={{ mb: 2 }}>
              {error || t("peladas.voting.results.error.not_found")}
            </Alert>
            {matchesButton}
          </>
        )}

        {!isRestricted && !error && results && (
          <Stack spacing={3}>
            <ResultsHero players={rated} />
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { sm: "repeat(2, minmax(0, 1fr))" },
                gap: 3,
              }}
            >
              <ResultsLeaders
                title={t("peladas.voting.results.top_scorer")}
                players={results.striker}
                stat="goals"
              />
              <ResultsLeaders
                title={t("peladas.voting.results.top_assists")}
                players={results.garcom}
                stat="assists"
              />
            </Box>
            <ResultsRanking rated={rated} unrated={unrated} />
            {results.is_admin && results.voters?.length > 0 && (
              <Section
                title={t("peladas.voting.results.voter_transparency")}
                description={t("peladas.voting.status.admin_only")}
              >
                <VoterStatusGroups voters={results.voters} />
              </Section>
            )}
          </Stack>
        )}
      </Container>
    </Box>
  );
}
