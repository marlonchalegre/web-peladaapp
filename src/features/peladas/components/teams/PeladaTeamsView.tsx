import {
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent,
} from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  IconButton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useTranslation } from "react-i18next";
import type {
  DrawAlgorithm,
  DrawJustification,
  Pelada,
  Team,
  Transaction,
  User,
} from "../../../../shared/api/endpoints";
import PrettyConfirmDialog from "../../../../shared/components/PrettyConfirmDialog";
import ActionBar from "../../../../shared/components/layout/ActionBar";
import EmptyState from "../../../../shared/components/layout/EmptyState";
import PageHeader from "../../../../shared/components/layout/PageHeader";
import Section from "../../../../shared/components/layout/Section";
import { useFlight } from "../../../../shared/hooks/useFlight";
import { useCopyFeedback } from "../../../../shared/hooks/useCopyFeedback";
import { getWizardNextStepLabel } from "../../utils/formatUtils";
import {
  copyToClipboard,
  generateAvailablePlayersText,
} from "../../utils/exportUtils";
import {
  getPaidPlayerIds,
  isMensalista,
  sortPlayersByPosition,
} from "../../utils/playerUtils";
import DrawJustificationCard from "../DrawJustificationCard";
import PeladaTabsBar from "../PeladaTabsBar";
import PeladaWizardStepper from "../PeladaWizardStepper";
import DrawSettings from "./DrawSettings";
import PlayerActionMenu, { type MenuTarget } from "./PlayerActionMenu";
import TeamPanel from "./TeamPanel";
import TeamPlayerRow from "./TeamPlayerRow";
import type { PlayerWithUser } from "./types";

type Side = "home" | "away";

export interface PeladaTeamsViewProps {
  pelada: Pelada;
  teams: Team[];
  teamPlayers: Record<string, PlayerWithUser[]>;
  benchPlayers: PlayerWithUser[];
  homeGk: PlayerWithUser | null;
  awayGk: PlayerWithUser | null;
  scores: Record<string, number>;
  isAdmin: boolean;
  processing: boolean;
  error?: string | null;
  onDismissError: () => void;
  drawJustification: DrawJustification | null;
  currentUser?: User | null;
  peladaTransactions?: Transaction[];
  onDragStartPlayer: (
    event: DragEvent<HTMLElement>,
    playerId: string,
    sourceTeamId: string | null,
  ) => void;
  dropToTeam: (event: DragEvent<HTMLElement>, teamId: string) => void;
  dropToBench: (event: DragEvent<HTMLElement>) => void;
  dropToFixedGk: (event: DragEvent<HTMLElement>, side: Side) => void;
  removeFixedGk: (side: Side) => void;
  onMoveToTeam: (playerId: string, teamId: string) => void;
  onSendToBench: (playerId: string) => void;
  onMoveToFixedGk: (playerId: string, side: Side) => void;
  onRandomizeTeams: (options: {
    algorithm: DrawAlgorithm;
    useHistory: boolean;
    favorDrought?: boolean;
  }) => void;
  onUpdatePlayersPerTeam: (count: number) => void;
  onUpdateNumTeams: (count: number) => void;
  onToggleFixedGk: (enabled: boolean) => void;
  onOpenJustificationDialog: () => void;
  onCreateTeam: (name: string) => Promise<void> | void;
  onDeleteTeam: (teamId: string) => Promise<void> | void;
  onStartClick: () => void;
  onCopyAnnouncement: () => Promise<boolean | void> | boolean | void;
  onMarkPaid: (playerId: string) => void;
  onReversePayment: (playerId: string) => void;
  onAddPlayersClick: () => void;
  onRemovePlayerFromPelada: (player: PlayerWithUser) => void;
  onOpenArrivalOrder: () => void;
  onOpenCaptainDraft: () => void;
}

/** The teams of a pelada. Admins draw and adjust; everyone else reads. */
export default function PeladaTeamsView({
  pelada,
  teams,
  teamPlayers,
  benchPlayers,
  homeGk,
  awayGk,
  scores,
  isAdmin,
  processing,
  error,
  onDismissError,
  drawJustification,
  currentUser,
  peladaTransactions,
  onDragStartPlayer,
  dropToTeam,
  dropToBench,
  dropToFixedGk,
  removeFixedGk,
  onMoveToTeam,
  onSendToBench,
  onMoveToFixedGk,
  onRandomizeTeams,
  onUpdatePlayersPerTeam,
  onUpdateNumTeams,
  onToggleFixedGk,
  onOpenJustificationDialog,
  onCreateTeam,
  onDeleteTeam,
  onStartClick,
  onCopyAnnouncement,
  onMarkPaid,
  onReversePayment,
  onAddPlayersClick,
  onRemovePlayerFromPelada,
  onOpenArrivalOrder,
  onOpenCaptainDraft,
}: PeladaTeamsViewProps) {
  const { t } = useTranslation();
  const isPhone = useMediaQuery(useTheme().breakpoints.down("md"));
  const [algorithm, setAlgorithm] = useState<DrawAlgorithm>("classic");
  const [favorDrought, setFavorDrought] = useState(false);
  const [useHistory, setUseHistory] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [menuTarget, setMenuTarget] = useState<MenuTarget | null>(null);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);
  const { copied, triggerCopy } = useCopyFeedback(onCopyAnnouncement);
  const { copied: benchCopied, triggerCopy: copyBench } = useCopyFeedback(() =>
    copyToClipboard(generateAvailablePlayersText(benchPlayers, scores)),
  );

  const boardRef = useRef<HTMLDivElement>(null);
  useFlight(
    boardRef,
    teams
      .map(({ id }) => (teamPlayers[id] ?? []).map((player) => player.id))
      .join("|"),
  );

  const isWizard = isAdmin && pelada.status === "open";
  const playersPerTeam = pelada.players_per_team || 5;
  const numTeams = pelada.num_teams || teams.length || 2;
  const hasTeams = teams.length > 0;
  const paidPlayerIds = useMemo(
    () => getPaidPlayerIds(peladaTransactions),
    [peladaTransactions],
  );

  const scoreOf = (player: PlayerWithUser): number | null => {
    const score = scores[player.id] ?? scores[player.user_id] ?? player.grade;
    return typeof score === "number" ? score : null;
  };
  const averages = teams.map((team) => {
    const players = teamPlayers[team.id] ?? [];
    const known = players
      .map(scoreOf)
      .filter((score): score is number => score !== null);
    return {
      name: team.name,
      count: players.length,
      avg: known.length
        ? known.reduce((sum, score) => sum + score, 0) / known.length
        : null,
    };
  });
  const knownAverages = averages.filter(
    (item): item is typeof item & { avg: number } => item.avg !== null,
  );

  const locale = t("common.locale_code", "pt-BR");
  const date = pelada.scheduled_at ? new Date(pelada.scheduled_at) : null;
  const shortDate = date?.toLocaleDateString(locale, {
    day: "2-digit",
    month: "2-digit",
  });
  const when = date
    ? `${date.toLocaleDateString(locale, { weekday: "long" })}, ${shortDate}, ${date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}`
    : null;

  const addTeam = async () => {
    const nameOf = (number: number) =>
      t("peladas.teams.default_name", {
        number,
        defaultValue: "Time {{number}}",
      });
    let number = teams.length + 1;
    while (
      teams.some(
        (team) => team.name.toLowerCase() === nameOf(number).toLowerCase(),
      )
    ) {
      number += 1;
    }
    await onCreateTeam(nameOf(number));
  };

  const draw = () => {
    setSettingsOpen(false);
    onRandomizeTeams({
      algorithm,
      ...(algorithm === "balanced" && { favorDrought }),
      useHistory: algorithm !== "classic" && useHistory,
    });
  };

  const renderRow = (player: PlayerWithUser, teamId: string | null) => (
    <TeamPlayerRow
      key={player.id}
      player={player}
      score={scoreOf(player)}
      isSelf={Boolean(currentUser) && player.user_id === currentUser?.id}
      owesFee={
        isAdmin &&
        !isMensalista(player.member_type) &&
        !paidPlayerIds.has(player.id)
      }
      isAdmin={isAdmin}
      isToken={teamId === null}
      onDragStart={(event) => onDragStartPlayer(event, player.id, teamId)}
      onOpenMenu={(event: MouseEvent<HTMLElement>) =>
        setMenuTarget({ anchor: event.currentTarget, player, teamId })
      }
    />
  );

  const nextButton = isAdmin && (
    <Button
      variant="contained"
      size="large"
      onClick={onStartClick}
      data-testid="wizard-next-to-schedule"
    >
      {getWizardNextStepLabel(pelada.format, t)}
    </Button>
  );
  const copyButton = hasTeams && (
    <Button
      variant="outlined"
      size={isPhone ? "medium" : "large"}
      onClick={triggerCopy}
      startIcon={copied ? <CheckIcon /> : <ContentCopyIcon />}
      data-testid="copy-teams-button"
    >
      {copied
        ? t("common.copied", "Copiado!")
        : t("peladas.teams.copy_teams", "Copiar times")}
    </Button>
  );

  const showSettings = !isPhone || settingsOpen || !hasTeams;
  const drawSection =
    isAdmin && !showSettings ? (
      <Button
        fullWidth
        variant="outlined"
        onClick={() => setSettingsOpen(true)}
        data-testid="toggle-draw-settings"
      >
        {t("peladas.teams.open_settings", "Mudar sorteio")}
      </Button>
    ) : (
      isAdmin && (
        <Section
          title={t("peladas.teams.draw_section", "Sorteio")}
          action={
            isPhone && hasTeams ? (
              <Button
                onClick={() => setSettingsOpen(false)}
                data-testid="toggle-draw-settings"
              >
                {t("peladas.teams.close_settings", "Fechar ajustes")}
              </Button>
            ) : undefined
          }
        >
          <DrawSettings
            algorithm={algorithm}
            onAlgorithmChange={setAlgorithm}
            favorDrought={favorDrought}
            onFavorDroughtChange={setFavorDrought}
            useHistory={useHistory}
            onUseHistoryChange={setUseHistory}
            numTeams={numTeams}
            playersPerTeam={playersPerTeam}
            onNumTeamsChange={onUpdateNumTeams}
            onPlayersPerTeamChange={onUpdatePlayersPerTeam}
            fixedGoalkeepers={Boolean(pelada.fixed_goalkeepers)}
            onFixedGoalkeepersChange={onToggleFixedGk}
            homeGk={homeGk}
            awayGk={awayGk}
            onDropFixedGk={dropToFixedGk}
            onRemoveFixedGk={removeFixedGk}
            hasTeams={hasTeams}
            processing={processing}
            onDraw={draw}
            onOpenArrivalOrder={onOpenArrivalOrder}
            onOpenCaptainDraft={onOpenCaptainDraft}
          />
        </Section>
      )
    );
  const justification = (drawJustification || knownAverages.length > 1) && (
    <DrawJustificationCard
      justification={drawJustification}
      teamAverages={knownAverages}
      playersPerTeam={playersPerTeam}
      homeGkName={homeGk?.user?.name}
      awayGkName={awayGk?.user?.name}
      onOpenDialog={onOpenJustificationDialog}
    />
  );

  return (
    <>
      {!isWizard && (
        <PeladaTabsBar
          peladaId={pelada.id}
          orgId={pelada.organization_id}
          orgName={pelada.organization_name}
          dateStr={shortDate}
          status={pelada.status}
          active="teams"
        />
      )}
      <Container sx={{ pb: { xs: 4, md: 8 } }}>
        <PageHeader
          underNav={!isWizard}
          title={t("peladas.teams.page_title", "Times")}
          subtitle={
            [pelada.organization_name, when].filter(Boolean).join(", ") ||
            undefined
          }
          backTo={
            isWizard
              ? pelada.organization_id
                ? `/organizations/${pelada.organization_id}`
                : "/home"
              : undefined
          }
          backLabel={pelada.organization_name}
          actions={
            !isPhone && (
              <>
                {copyButton}
                {nextButton}
              </>
            )
          }
        />
        {isWizard && (
          <PeladaWizardStepper peladaId={pelada.id} activeStep={1} />
        )}
        {error && (
          <Alert severity="error" onClose={onDismissError} sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md:
                isAdmin || justification
                  ? "minmax(0, 1fr) 340px"
                  : "minmax(0, 1fr)",
            },
            gap: { xs: 3, md: 4 },
            alignItems: "start",
          }}
        >
          {isPhone && drawSection}

          <Box
            ref={boardRef}
            sx={{
              display: "grid",
              gap: 3,
              minWidth: 0,
              "&[data-flying='true'] section > div": { overflow: "visible" },
            }}
          >
            <Box component="section">
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  minHeight: 44,
                  mb: 1,
                }}
              >
                <Box component="h2" sx={{ m: 0, typography: "h3" }}>
                  {hasTeams
                    ? t("peladas.teams.count_teams", {
                        count: teams.length,
                        defaultValue: "{{count}} times",
                      })
                    : t("peladas.teams.no_teams_title", "Nenhum time ainda")}
                </Box>
                <Box sx={{ display: "flex", gap: 1 }}>
                  {isPhone && copyButton}
                  {isAdmin && !isPhone && (
                    <Button
                      onClick={addTeam}
                      disabled={processing}
                      startIcon={<AddIcon />}
                      data-testid="add-team-button"
                    >
                      {t("peladas.teams.add_team", "Adicionar time")}
                    </Button>
                  )}
                </Box>
              </Box>
              {hasTeams ? (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "minmax(0, 1fr)",
                      sm: "repeat(2, minmax(0, 1fr))",
                    },
                    gap: 2,
                    alignItems: "start",
                  }}
                >
                  {teams.map((team, index) => {
                    const players = sortPlayersByPosition(
                      teamPlayers[team.id] ?? [],
                    );
                    return (
                      <TeamPanel
                        key={team.id}
                        team={team}
                        average={averages[index].avg}
                        players={players}
                        playersPerTeam={playersPerTeam}
                        onDrop={
                          isAdmin
                            ? (event) => dropToTeam(event, team.id)
                            : undefined
                        }
                        onDelete={
                          isAdmin ? () => setTeamToDelete(team) : undefined
                        }
                      >
                        {players.map((player) => renderRow(player, team.id))}
                      </TeamPanel>
                    );
                  })}
                </Box>
              ) : (
                <Section>
                  <EmptyState
                    title={
                      isAdmin
                        ? t(
                            "peladas.teams.empty_admin",
                            "Sorteie os times ou monte um por um.",
                          )
                        : t(
                            "peladas.teams.empty_member",
                            "O organizador ainda não montou os times.",
                          )
                    }
                  />
                </Section>
              )}
              {isAdmin && isPhone && (
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={addTeam}
                  disabled={processing}
                  startIcon={<AddIcon />}
                  data-testid="add-team-button"
                  sx={{ mt: 2 }}
                >
                  {t("peladas.teams.add_team", "Adicionar time")}
                </Button>
              )}
            </Box>

            {(isAdmin || benchPlayers.length > 0) && (
              <Box
                onDragOver={(event) => isAdmin && event.preventDefault()}
                onDrop={(event) => isAdmin && dropToBench(event)}
                data-testid="bench"
              >
                <Section
                  flush
                  title={t("peladas.teams.bench_count", {
                    count: benchPlayers.length,
                    defaultValue: "Banco, {{count}}",
                  })}
                  action={
                    isAdmin ? (
                      <Box sx={{ display: "flex", flexShrink: 0 }}>
                        {benchPlayers.length > 0 && (
                          <IconButton
                            onClick={copyBench}
                            aria-label={
                              benchCopied
                                ? t("common.copied", "Copiado!")
                                : t("peladas.teams.copy_bench", "Copiar banco")
                            }
                            data-testid="copy-players-button"
                          >
                            {benchCopied ? <CheckIcon /> : <ContentCopyIcon />}
                          </IconButton>
                        )}
                        <Button
                          onClick={onAddPlayersClick}
                          disabled={processing}
                          data-testid="invite-player-button"
                          sx={{ flexShrink: 0 }}
                        >
                          {t(
                            "peladas.available.button.add_players",
                            "Adicionar jogadores",
                          )}
                        </Button>
                      </Box>
                    ) : undefined
                  }
                >
                  {benchPlayers.length === 0 ? (
                    <EmptyState
                      title={t(
                        "peladas.teams.bench_empty",
                        "Todos os confirmados estão em um time.",
                      )}
                    />
                  ) : (
                    <Box
                      component="ul"
                      sx={{
                        listStyle: "none",
                        m: 0,
                        p: 0,
                        "& > li:first-of-type": { borderTop: 0 },
                      }}
                    >
                      {benchPlayers.map((player) => renderRow(player, null))}
                    </Box>
                  )}
                </Section>
              </Box>
            )}
          </Box>

          {(isAdmin || justification) && (
            <Box sx={{ display: "grid", gap: 3, minWidth: 0 }}>
              {!isPhone && drawSection}
              {justification}
            </Box>
          )}
        </Box>

        {isPhone && nextButton && <ActionBar>{nextButton}</ActionBar>}
      </Container>

      <PlayerActionMenu
        target={menuTarget}
        teams={teams}
        fixedGoalkeepers={Boolean(pelada.fixed_goalkeepers)}
        feePaid={
          menuTarget && !isMensalista(menuTarget.player.member_type)
            ? paidPlayerIds.has(menuTarget.player.id)
            : null
        }
        onClose={() => setMenuTarget(null)}
        onMoveToTeam={onMoveToTeam}
        onSendToBench={onSendToBench}
        onMoveToFixedGk={onMoveToFixedGk}
        onMarkPaid={onMarkPaid}
        onReversePayment={onReversePayment}
        onRemove={onRemovePlayerFromPelada}
      />
      <PrettyConfirmDialog
        open={Boolean(teamToDelete)}
        onClose={() => setTeamToDelete(null)}
        onConfirm={() => {
          if (teamToDelete) void onDeleteTeam(teamToDelete.id);
          setTeamToDelete(null);
        }}
        title={t("peladas.teams.delete_title", {
          name: teamToDelete?.name,
          defaultValue: "Excluir {{name}}?",
        })}
        description={t(
          "peladas.teams.delete_body",
          "Os jogadores deste time voltam para o banco.",
        )}
        confirmLabel={t("peladas.teams.delete_confirm", "Excluir time")}
        severity="error"
      />
    </>
  );
}
