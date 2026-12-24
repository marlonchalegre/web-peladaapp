import { describe, expect, it } from "vitest";
import type { OrganizationPlayerStats } from "../../../shared/api/endpoints";
import {
  computeWeeklyPresenceSummary,
  gapToNext,
  getGkGoalsConcededPerMatch,
  getGkWinRate,
  getHighlightMinPeladas,
  getMetricNumericValue,
  isGoalkeeperHighlightEligible,
  isGoalkeeperPlayer,
  isHighlightEligible,
  pickGoalkeeperHighlights,
  rankByMetric,
  sortStatsByMetric,
} from "./organizationStatsUtils";

const player = (player_id: string, goal: number) =>
  ({ player_id, player_name: player_id, goal }) as OrganizationPlayerStats;

describe("rankByMetric and gapToNext", () => {
  const ranking = rankByMetric(
    [player("third", 4), player("first", 9), player("tie", 9)],
    "goals",
  );

  it("shares the rank between players with the same value", () => {
    expect(ranking.map((row) => row.rank)).toEqual([1, 1, 3]);
  });

  it("tells how far a player is from whoever is right above", () => {
    expect(gapToNext(ranking, "third")).toEqual({ gap: 5, rank: 1 });
  });

  it("has no gap at the top or for someone outside the ranking", () => {
    expect(gapToNext(ranking, "tie")).toBeNull();
    expect(gapToNext(ranking, "nobody")).toBeNull();
  });
});

describe("sortStatsByMetric and getMetricNumericValue", () => {
  const players: OrganizationPlayerStats[] = [
    {
      player_id: "p1",
      player_name: "P1",
      goal: 3,
      assist: 5,
      own_goal: 0,
      peladas_played: 10,
      titles: 1,
      avg_rating: 7.5,
    },
    {
      player_id: "p2",
      player_name: "P2",
      goal: 8,
      assist: 2,
      own_goal: 0,
      peladas_played: 6,
      titles: 3,
      avg_rating: 8.4,
    },
  ];

  it("sorts by all supported metrics and extracts values", () => {
    expect(sortStatsByMetric(players, "goals")[0].player_id).toBe("p2");
    expect(sortStatsByMetric(players, "assists")[0].player_id).toBe("p1");
    expect(sortStatsByMetric(players, "presence")[0].player_id).toBe("p1");
    expect(sortStatsByMetric(players, "titles")[0].player_id).toBe("p2");
    expect(sortStatsByMetric(players, "rating")[0].player_id).toBe("p2");

    expect(getMetricNumericValue(undefined, "goals")).toBe(0);
    expect(getMetricNumericValue(players[0], "goals")).toBe(3);
    expect(getMetricNumericValue(players[0], "assists")).toBe(5);
    expect(getMetricNumericValue(players[0], "presence")).toBe(10);
    expect(getMetricNumericValue(players[0], "titles")).toBe(1);
    expect(getMetricNumericValue(players[0], "rating")).toBe(7.5);
  });
});

describe("goalkeeper and highlight eligibility helpers", () => {
  it("computes highlight minimum peladas and eligibility", () => {
    expect(getHighlightMinPeladas(0)).toBe(2);
    expect(getHighlightMinPeladas(10)).toBe(4);
    expect(
      isHighlightEligible({
        player_id: "1",
        peladas_played: 4,
        total_peladas: 10,
      } as OrganizationPlayerStats),
    ).toBe(true);
    expect(
      isHighlightEligible({
        player_id: "2",
        peladas_played: 3,
        total_peladas: 10,
      } as OrganizationPlayerStats),
    ).toBe(false);
  });

  it("evaluates goalkeeper stats and picks highlights", () => {
    const gk1 = {
      player_id: "gk1",
      player_name: "GK 1",
      player_position: "Goalkeeper",
      peladas_played: 6,
      total_peladas: 10,
      gk_matches: 5,
      gk_goals_conceded: 10,
      gk_wins: 4,
    } as OrganizationPlayerStats;
    const gk2 = {
      player_id: "gk2",
      player_name: "GK 2",
      player_position: "Defender",
      peladas_played: 6,
      total_peladas: 10,
      gk_matches: 2,
      gk_goals_conceded: 2,
      gk_wins: 1,
    } as OrganizationPlayerStats;
    const ineligible = {
      player_id: "gk3",
      player_name: "GK 3",
      peladas_played: 1,
      total_peladas: 10,
      gk_matches: 0,
    } as OrganizationPlayerStats;

    expect(isGoalkeeperPlayer(gk1)).toBe(true);
    expect(isGoalkeeperPlayer(gk2)).toBe(false);
    expect(isGoalkeeperHighlightEligible(gk1, 10)).toBe(true);
    expect(isGoalkeeperHighlightEligible(gk2, 10)).toBe(true);
    expect(isGoalkeeperHighlightEligible(ineligible, 10)).toBe(false);

    expect(getGkGoalsConcededPerMatch(gk1)).toBe(2);
    expect(getGkGoalsConcededPerMatch(ineligible)).toBe(0);
    expect(getGkWinRate(gk1)).toBe(80);
    expect(getGkWinRate(ineligible)).toBe(0);

    const { gkWall, gkWinRate } = pickGoalkeeperHighlights(
      [gk1, gk2, ineligible],
      10,
    );
    expect(gkWall?.player_id).toBe("gk2");
    expect(gkWinRate?.player_id).toBe("gk1");
  });

  it("computes weekly presence summary", () => {
    expect(computeWeeklyPresenceSummary([])).toEqual({
      presenceMax: 1,
      presenceWeeksAvg: 0,
      worstWeek: undefined,
    });
    const summary = computeWeeklyPresenceSummary([
      { week_start: "2026-01-01", confirmed: 12 },
      { week_start: "2026-01-08", confirmed: 8 },
      { week_start: "2026-01-15", confirmed: 10 },
    ]);
    expect(summary.presenceMax).toBe(12);
    expect(summary.presenceWeeksAvg).toBe(10);
    expect(summary.worstWeek?.confirmed).toBe(8);
  });
});
