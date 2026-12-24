import { describe, expect, it } from "vitest";
import type { OrganizationPlayerStats } from "../../../shared/api/endpoints";
import { gapToNext, rankByMetric } from "./organizationStatsUtils";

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
