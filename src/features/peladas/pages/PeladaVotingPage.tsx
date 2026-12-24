import { useEffect, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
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
  LinearProgress,
  Snackbar,
  Typography,
} from "@mui/material";
import { api } from "../../../shared/api/client";
import {
  createApi,
  type VotingInfo,
  type VotingStatus,
} from "../../../shared/api/endpoints";
import { useAuth } from "../../../app/providers/AuthContext";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/Loading";
import ActionBar from "../../../shared/components/layout/ActionBar";
import EmptyState from "../../../shared/components/layout/EmptyState";
import PageHeader from "../../../shared/components/layout/PageHeader";
import Section from "../../../shared/components/layout/Section";
import PeladaTabsBar from "../components/PeladaTabsBar";
import VoteCard, { type PlayerVote } from "./voting/VoteCard";
import VoterStatusGroups from "./voting/VoterStatusGroups";

const endpoints = createApi(api);

export default function PeladaVotingPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { user } = useAuth();
  const peladaId = id!;

  const [votingInfo, setVotingInfo] = useState<VotingInfo | null>(null);
  const [votingStatus, setVotingStatus] = useState<VotingStatus | null>(null);
  const [playerVotes, setPlayerVotes] = useState<PlayerVote[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmToggle, setConfirmToggle] = useState<{
    playerId: string;
    name: string;
  } | null>(null);

  const isAdmin = Boolean(votingInfo?.is_admin);

  useEffect(() => {
    if (!peladaId) return;
    // A late answer to an older request must not undo stars already given.
    let isCurrent = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!user) {
          setError(t("peladas.voting.error.unauthenticated"));
          return;
        }

        const [info, status] = await Promise.all([
          endpoints.getVotingInfo(peladaId),
          endpoints.getVotingStatus(peladaId),
        ]);
        if (!isCurrent) return;

        setVotingInfo(info);
        setVotingStatus(status);

        if (!info.can_vote && !info.is_admin) {
          setError(info.message || t("peladas.voting.error.cannot_vote"));
          return;
        }

        const currentVotesByTarget = new Map(
          info.current_votes?.map((v) => [v.target_id, v.stars]),
        );

        const votes: PlayerVote[] = info.eligible_players.map((p) => ({
          playerId: p.player_id,
          userId: p.user_id,
          avatarFilename: p.avatar_filename,
          playerName: p.name,
          position: p.position,
          stars: currentVotesByTarget.get(p.player_id) ?? null,
          goals: p.goals ?? 0,
          assists: p.assists ?? 0,
          own_goals: p.own_goals ?? 0,
          voting_enabled: p.voting_enabled ?? true,
        }));
        setPlayerVotes(votes);
      } catch (error: unknown) {
        if (!isCurrent) return;
        const message =
          error instanceof Error
            ? error.message
            : t("peladas.voting.error.load_failed");
        setError(message);
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    loadData();
    return () => {
      isCurrent = false;
    };
  }, [peladaId, user, t]);

  const handleVoteChange = (playerId: string, stars: number | null) => {
    setPlayerVotes((prev) =>
      prev.map((pv) => (pv.playerId === playerId ? { ...pv, stars } : pv)),
    );
  };

  const handleToggleVoting = async (playerId: string, enabled: boolean) => {
    try {
      setSubmitting(true);
      setError(null);
      await endpoints.updateVotingEnabled(peladaId, playerId, enabled);

      setPlayerVotes((prev) =>
        prev.map((pv) =>
          pv.playerId === playerId
            ? {
                ...pv,
                voting_enabled: enabled,
                stars: enabled ? pv.stars : null,
              }
            : pv,
        ),
      );

      setSuccess(
        enabled
          ? t(
              "peladas.voting.success.player_enabled",
              "Jogador habilitado para votação",
            )
          : t(
              "peladas.voting.success.player_disabled",
              "Jogador desabilitado para votação e votos anteriores removidos",
            ),
      );
      setConfirmToggle(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t("peladas.voting.error.toggle_failed");
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const allVotesComplete =
    playerVotes.length > 0 &&
    playerVotes.every((pv) => !pv.voting_enabled || pv.stars !== null);

  const handleSubmit = async () => {
    if (!allVotesComplete || !votingInfo?.voter_player_id) return;

    try {
      setSubmitting(true);
      setError(null);
      setSuccess(null);

      const votes = playerVotes
        .filter((pv) => pv.voting_enabled)
        .map((pv) => ({
          target_id: pv.playerId,
          stars: pv.stars as number,
        }));

      await endpoints.batchCastVotes(peladaId, {
        voter_id: votingInfo.voter_player_id,
        votes,
      });

      setSuccess(t("peladas.voting.success.saved"));
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : t("peladas.voting.error.save_failed");
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading message={t("common.loading")} />;
  }

  const tabs = (
    <PeladaTabsBar peladaId={peladaId} status="closed" active="voting" />
  );

  if (error && !votingInfo) {
    return (
      <>
        {tabs}
        <Container maxWidth="lg" sx={{ pt: 3 }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
          <Button
            variant="outlined"
            component={RouterLink}
            to={`/peladas/${peladaId}`}
          >
            {t("peladas.voting.button.back_to_pelada")}
          </Button>
        </Container>
      </>
    );
  }

  const canVote = Boolean(votingInfo?.can_vote);
  const toRate = playerVotes.filter((vote) => vote.voting_enabled);
  const ratedCount = toRate.filter((vote) => vote.stars !== null).length;
  const votingProgress = votingStatus?.total_eligible
    ? Math.min(
        100,
        Math.round(
          ((votingStatus.total_voted ?? 0) / votingStatus.total_eligible) * 100,
        ),
      )
    : 0;

  const dismissFeedback = () => {
    setSuccess(null);
    setError(null);
  };

  return (
    <Box>
      {tabs}
      <Container
        maxWidth="lg"
        data-testid="voting-page-container"
        sx={{ pb: 4 }}
      >
        <PageHeader
          underNav
          title={t("peladas.voting.title")}
          subtitle={
            canVote
              ? t("peladas.voting.info.instructions")
              : t("peladas.voting.info.admin_instructions")
          }
          actions={
            votingInfo?.voting_ended && (
              <Button
                variant="outlined"
                component={RouterLink}
                to={`/peladas/${peladaId}/results`}
              >
                {t("peladas.voting.button.view_results")}
              </Button>
            )
          }
        />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { md: "minmax(0, 1fr) 340px" },
            // The bar follows the votes, however tall the column beside them is.
            gridTemplateRows: { md: "auto 1fr" },
            columnGap: 4,
            alignItems: "start",
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            {votingInfo?.has_voted && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {t("peladas.voting.info.already_voted_view_change")}
              </Alert>
            )}
            <Section flush>
              {playerVotes.length === 0 ? (
                <EmptyState
                  title={t("peladas.voting.warning.no_eligible_players")}
                />
              ) : (
                <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                  {playerVotes.map((vote) => (
                    <VoteCard
                      key={vote.playerId}
                      vote={vote}
                      canVote={canVote}
                      isAdmin={isAdmin}
                      isBusy={submitting}
                      onRate={handleVoteChange}
                      onToggle={({ playerId, playerName, voting_enabled }) =>
                        voting_enabled
                          ? setConfirmToggle({ playerId, name: playerName })
                          : handleToggleVoting(playerId, true)
                      }
                    />
                  ))}
                </Box>
              )}
            </Section>
          </Box>

          <Section
            title={t("peladas.voting.status.title")}
            sx={{
              mt: { xs: 3, md: 0 },
              gridColumn: { md: 2 },
              gridRow: { md: "1 / span 2" },
            }}
          >
            <Typography sx={{ fontWeight: 700, mb: 1 }}>
              {t("peladas.voting.status.votes_count", {
                voted: votingStatus?.total_voted ?? 0,
                total: votingStatus?.total_eligible ?? 0,
              })}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={votingProgress}
              aria-label={t("peladas.voting.status.title")}
              sx={{ height: 8, borderRadius: 4, mb: 2 }}
            />
            {isAdmin ? (
              <VoterStatusGroups voters={votingStatus?.voters ?? []} />
            ) : (
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {t("peladas.voting.status.confidential_hint")}
              </Typography>
            )}
          </Section>

          <Box sx={{ gridColumn: 1 }}>
            {canVote && playerVotes.length > 0 && (
              <ActionBar>
                <Typography
                  aria-live="polite"
                  sx={{ mr: "auto", pr: 1, fontWeight: 600 }}
                >
                  {t("peladas.voting.progress", {
                    rated: ratedCount,
                    total: toRate.length,
                  })}
                </Typography>
                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={!allVotesComplete || submitting}
                  data-testid="save-votes-button"
                >
                  {submitting
                    ? t("common.sending")
                    : t("peladas.voting.button.save")}
                </Button>
              </ActionBar>
            )}
          </Box>
        </Box>

        <Snackbar
          open={Boolean(success || error)}
          autoHideDuration={6000}
          onClose={dismissFeedback}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <Alert
            onClose={dismissFeedback}
            severity={error ? "error" : "success"}
            variant="filled"
            sx={{ width: "100%" }}
          >
            {error || success}
          </Alert>
        </Snackbar>
        <Dialog
          open={!!confirmToggle}
          onClose={() => setConfirmToggle(null)}
          aria-labelledby="confirm-disable-title"
          aria-describedby="confirm-disable-description"
        >
          <DialogTitle id="confirm-disable-title">
            {t("peladas.voting.dialog.disable_title", {
              name: confirmToggle?.name,
            })}
          </DialogTitle>
          <DialogContent>
            <DialogContentText id="confirm-disable-description">
              {t("peladas.voting.dialog.disable_description")}
              <Box
                component="span"
                sx={{
                  display: "block",
                  mt: 1,
                  fontWeight: "bold",
                  color: "error.main",
                }}
              >
                {t("peladas.voting.dialog.disable_warning")}
              </Box>
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmToggle(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              onClick={() =>
                confirmToggle &&
                handleToggleVoting(confirmToggle.playerId, false)
              }
              color="error"
              variant="contained"
              autoFocus
            >
              {t("common.actions.disable")}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}
