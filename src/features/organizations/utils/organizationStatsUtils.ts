import type {
  OrganizationPlayerStats,
  WeeklyPresence,
} from "../../../shared/api/endpoints";

export type MetricType = "goals" | "assists" | "presence" | "titles" | "rating";

export function sortStatsByMetric(
  stats: OrganizationPlayerStats[],
  metric: MetricType,
): OrganizationPlayerStats[] {
  const copy = [...stats];
  switch (metric) {
    case "goals":
      return copy.sort((a, b) => (b.goal || 0) - (a.goal || 0));
    case "assists":
      return copy.sort((a, b) => (b.assist || 0) - (a.assist || 0));
    case "presence":
      return copy.sort(
        (a, b) => (b.peladas_played || 0) - (a.peladas_played || 0),
      );
    case "titles":
      return copy.sort((a, b) => (b.titles || 0) - (a.titles || 0));
    case "rating":
      return copy.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
    default:
      return copy.sort((a, b) => (b.goal || 0) - (a.goal || 0));
  }
}

export function getMetricNumericValue(
  item: OrganizationPlayerStats | undefined,
  metric: MetricType,
): number {
  if (!item) return 0;
  switch (metric) {
    case "goals":
      return item.goal || 0;
    case "assists":
      return item.assist || 0;
    case "presence":
      return item.peladas_played || 0;
    case "titles":
      return item.titles || 0;
    case "rating":
      return item.avg_rating || 0;
    default:
      return 0;
  }
}

export interface RankedPlayer {
  player: OrganizationPlayerStats;
  value: number;
  /** Shared by players with the same value. */
  rank: number;
}

export function rankByMetric(
  stats: OrganizationPlayerStats[],
  metric: MetricType,
): RankedPlayer[] {
  let rank = 0;
  let previous: number | null = null;
  return sortStatsByMetric(stats, metric).map((player, index) => {
    const value = getMetricNumericValue(player, metric);
    if (value !== previous) rank = index + 1;
    previous = value;
    return { player, value, rank };
  });
}

/** How far a player is from whoever is right above, or null at the top. */
export function gapToNext(
  ranking: RankedPlayer[],
  playerId: string,
): { gap: number; rank: number } | null {
  const mine = ranking.find((row) => row.player.player_id === playerId);
  if (!mine) return null;
  const above = ranking.filter((row) => row.value > mine.value).at(-1);
  return above ? { gap: above.value - mine.value, rank: above.rank } : null;
}

export const HIGHLIGHT_MIN_PARTICIPATION_RATE = 0.4;
export const HIGHLIGHT_MIN_PELADAS_FLOOR = 2;

export function getHighlightMinPeladas(totalPeladas: number): number {
  return Math.max(
    HIGHLIGHT_MIN_PELADAS_FLOOR,
    Math.ceil(Math.max(0, totalPeladas) * HIGHLIGHT_MIN_PARTICIPATION_RATE),
  );
}

export function isHighlightEligible(
  player: OrganizationPlayerStats,
  totalPeladas = 0,
): boolean {
  const seasonTotal = Math.max(player.total_peladas ?? 0, totalPeladas, 0);
  return (player.peladas_played || 0) >= getHighlightMinPeladas(seasonTotal);
}

const GOALKEEPER_POSITION = "goalkeeper";

export function isGoalkeeperPlayer(player: OrganizationPlayerStats): boolean {
  return player.player_position?.toLowerCase() === GOALKEEPER_POSITION;
}

export function isGoalkeeperHighlightEligible(
  player: OrganizationPlayerStats,
  totalPeladas = 0,
): boolean {
  if (!isHighlightEligible(player, totalPeladas)) return false;
  const gkMatches = player.gk_matches || 0;
  return isGoalkeeperPlayer(player) ? gkMatches > 0 : gkMatches >= 2;
}

export function getGkGoalsConcededPerMatch(
  player: OrganizationPlayerStats,
): number {
  const matches = player.gk_matches || 0;
  if (matches <= 0) return 0;
  return (player.gk_goals_conceded || 0) / matches;
}

export function getGkWinRate(player: OrganizationPlayerStats): number {
  const matches = player.gk_matches || 0;
  if (matches <= 0) return 0;
  return ((player.gk_wins || 0) / matches) * 100;
}

export function pickGoalkeeperHighlights(
  stats: OrganizationPlayerStats[],
  totalPeladas = 0,
): {
  gkWall?: OrganizationPlayerStats;
  gkWinRate?: OrganizationPlayerStats;
} {
  let gkWall: OrganizationPlayerStats | undefined;
  let bestConceded = Infinity;
  let gkWinRate: OrganizationPlayerStats | undefined;
  let bestWinRate = -Infinity;

  for (const player of stats) {
    if (!isGoalkeeperHighlightEligible(player, totalPeladas)) continue;

    const matches = player.gk_matches || 0;
    const conceded = getGkGoalsConcededPerMatch(player);
    if (
      !gkWall ||
      conceded < bestConceded ||
      (conceded === bestConceded && matches > (gkWall.gk_matches || 0))
    ) {
      gkWall = player;
      bestConceded = conceded;
    }

    const winRate = getGkWinRate(player);
    if (
      !gkWinRate ||
      winRate > bestWinRate ||
      (winRate === bestWinRate && matches > (gkWinRate.gk_matches || 0))
    ) {
      gkWinRate = player;
      bestWinRate = winRate;
    }
  }

  return { gkWall, gkWinRate };
}

export function computeWeeklyPresenceSummary(weeklyPresence: WeeklyPresence[]) {
  const presenceMax = Math.max(1, ...weeklyPresence.map((w) => w.confirmed));
  const presenceWeeksAvg = weeklyPresence.length
    ? Math.round(
        weeklyPresence.reduce((acc, w) => acc + w.confirmed, 0) /
          weeklyPresence.length,
      )
    : 0;
  const worstWeek = weeklyPresence.reduce<WeeklyPresence | undefined>(
    (min, w) => (!min || w.confirmed < min.confirmed ? w : min),
    undefined,
  );
  return { presenceMax, presenceWeeksAvg, worstWeek };
}
