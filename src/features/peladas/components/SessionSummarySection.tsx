import { useMemo, useState } from "react";
import { Box, Typography } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { useTranslation } from "react-i18next";
import type { Match } from "../../../shared/api/endpoints";
import ChoiceBar from "../../../shared/components/layout/ChoiceBar";
import PitchPanel from "../../../shared/components/layout/PitchPanel";
import Section from "../../../shared/components/layout/Section";
import {
  getMathematicalChampion,
  getStandingPoints,
  getTopPlayersByStat,
  type StandingRow,
} from "../utils/standingsUtils";
import StandingsPanel from "./StandingsPanel";
import PlayerStatsPanel, { type PlayerStatRow } from "./PlayerStatsPanel";

type SummaryTab = "standings" | "stats";

interface SessionSummarySectionProps {
  standings: StandingRow[];
  playerStats: PlayerStatRow[];
  onToggleSort: (by: "goals" | "assists") => void;
  /** Champion and leaders, once the pelada is over. */
  showHighlights?: boolean;
  matches?: Match[];
}

interface LeaderProps {
  label: string;
  figure: string;
  players: PlayerStatRow[];
}

function Leader({ label, figure, players }: LeaderProps) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontSize: "0.875rem", color: "hero.textMuted" }}>
        {label}
      </Typography>
      {players.map((player) => (
        <Typography
          key={player.playerId}
          sx={{ fontWeight: 700, lineHeight: 1.3, overflowWrap: "anywhere" }}
        >
          {player.name}
        </Typography>
      ))}
      <Typography sx={{ fontSize: "0.875rem" }}>{figure}</Typography>
    </Box>
  );
}

/** How the pelada stands, or how it ended: champion, leaders and tables. */
export default function SessionSummarySection({
  standings,
  playerStats,
  onToggleSort,
  showHighlights = false,
  matches,
}: SessionSummarySectionProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<SummaryTab>("standings");

  const { champion, scorers, assisters } = useMemo(
    () =>
      showHighlights
        ? {
            champion: getMathematicalChampion(standings, matches),
            scorers: getTopPlayersByStat(playerStats, "goals"),
            assisters: getTopPlayersByStat(playerStats, "assists"),
          }
        : { champion: null, scorers: [], assisters: [] },
    [showHighlights, standings, playerStats, matches],
  );

  const hasHighlights =
    Boolean(champion) || scorers.length > 0 || assisters.length > 0;

  return (
    <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: "minmax(0,1fr)" }}>
      {hasHighlights && (
        <PitchPanel data-testid="session-podium-highlights">
          {champion && (
            <Box sx={{ mb: scorers.length || assisters.length ? 3 : 0 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                  color: "gold.main",
                }}
              >
                <EmojiEventsIcon sx={{ fontSize: 20 }} />
                <Typography component="span" sx={{ fontWeight: 600 }}>
                  {t("common.champion")}
                </Typography>
              </Box>
              <Typography
                sx={{
                  fontWeight: 900,
                  fontStretch: "120%",
                  letterSpacing: "-0.04em",
                  fontSize: { xs: "2.75rem", md: "4.5rem" },
                  lineHeight: 1,
                  my: 0.5,
                  overflowWrap: "anywhere",
                }}
              >
                {champion.name || t("peladas.matches.team_fallback")}
              </Typography>
              <Typography sx={{ color: "hero.textMuted" }}>
                {t("peladas.matches.champion_record", {
                  points: getStandingPoints(champion),
                  wins: champion.wins,
                  draws: champion.draws,
                  losses: champion.losses,
                })}
              </Typography>
            </Box>
          )}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 2,
              maxWidth: 560,
            }}
          >
            {scorers.length > 0 && (
              <Leader
                label={t("peladas.dashboard.summary.top_scorer")}
                figure={t("peladas.matches.mark_goals", {
                  count: scorers[0].goals,
                })}
                players={scorers}
              />
            )}
            {assisters.length > 0 && (
              <Leader
                label={t("peladas.matches.top_assister")}
                figure={t("peladas.matches.assist_total", {
                  count: assisters[0].assists,
                })}
                players={assisters}
              />
            )}
          </Box>
        </PitchPanel>
      )}

      <Box>
        <ChoiceBar<SummaryTab>
          label={t("peladas.matches.summary_subtabs_label")}
          value={activeTab}
          onChange={setActiveTab}
          options={[
            {
              key: "standings",
              label: t("peladas.matches.by_team"),
              testId: "summary-tab-standings",
            },
            {
              key: "stats",
              label: t("peladas.matches.by_player"),
              testId: "summary-tab-stats",
            },
          ]}
        />
        <Section flush sx={{ mt: 1.5 }}>
          {activeTab === "standings" ? (
            <StandingsPanel
              standings={standings}
              matches={matches}
              championTeamId={showHighlights ? champion?.teamId : undefined}
            />
          ) : (
            <PlayerStatsPanel
              playerStats={playerStats}
              onToggleSort={onToggleSort}
            />
          )}
        </Section>
      </Box>
    </Box>
  );
}
