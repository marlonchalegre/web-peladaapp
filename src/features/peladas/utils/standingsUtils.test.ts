import { describe, it, expect } from "vitest";
import type { TFunction } from "i18next";
import {
  formatGoalDifference,
  getMatchStageLabel,
  getMatchWinnerTeamId,
  getStandingPoints,
  getTopPlayersByStat,
  isAbsoluteTie,
  isKnockoutStage,
  getMathematicalChampion,
  type StandingRow,
} from "./standingsUtils";
import type { Match } from "../../../shared/api/endpoints";

describe("standingsUtils", () => {
  describe("getStandingPoints", () => {
    it("uses points if defined", () => {
      expect(getStandingPoints({ wins: 2, draws: 1, points: 10 })).toBe(10);
    });

    it("calculates 3*wins + draws when points is undefined", () => {
      expect(getStandingPoints({ wins: 2, draws: 1 })).toBe(7);
    });
  });

  describe("isAbsoluteTie", () => {
    it("returns true when points, GD and GF are identical", () => {
      const a: StandingRow = {
        teamId: "1",
        name: "A",
        wins: 1,
        draws: 1,
        losses: 0,
        goalsFor: 4,
        goalsAgainst: 2,
        goalDifference: 2,
      };
      const b: StandingRow = { ...a, teamId: "2", name: "B" };
      expect(isAbsoluteTie(a, b)).toBe(true);
    });

    it("returns false when any tiebreak differs", () => {
      const a: StandingRow = {
        teamId: "1",
        name: "A",
        wins: 1,
        draws: 1,
        losses: 0,
        goalsFor: 4,
        goalsAgainst: 2,
        goalDifference: 2,
      };
      const bDifferentPoints: StandingRow = { ...a, wins: 2 };
      const bDifferentGD: StandingRow = { ...a, goalDifference: 3 };
      const bDifferentGF: StandingRow = { ...a, goalsFor: 5 };

      expect(isAbsoluteTie(a, bDifferentPoints)).toBe(false);
      expect(isAbsoluteTie(a, bDifferentGD)).toBe(false);
      expect(isAbsoluteTie(a, bDifferentGF)).toBe(false);
    });
  });

  describe("getMathematicalChampion - All Matches Finished", () => {
    it("returns null for empty standings", () => {
      expect(getMathematicalChampion([])).toBeNull();
    });

    it("returns null if first place has 0 wins and 0 draws", () => {
      const standings: StandingRow[] = [
        {
          teamId: "1",
          name: "Team 1",
          wins: 0,
          draws: 0,
          losses: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          goalDifference: 0,
          points: 0,
        },
      ];
      expect(getMathematicalChampion(standings)).toBeNull();
    });

    it("returns single team if it has at least one win or draw", () => {
      const standings: StandingRow[] = [
        {
          teamId: "1",
          name: "Team 1",
          wins: 1,
          draws: 0,
          losses: 0,
          goalsFor: 2,
          goalsAgainst: 0,
          goalDifference: 2,
          points: 3,
        },
      ];
      expect(getMathematicalChampion(standings)?.teamId).toBe("1");
    });

    it("returns champion when first place has strictly more points", () => {
      const standings: StandingRow[] = [
        {
          teamId: "1",
          name: "Team 1",
          wins: 2,
          draws: 0,
          losses: 0,
          goalsFor: 4,
          goalsAgainst: 1,
          goalDifference: 3,
          points: 6,
        },
        {
          teamId: "2",
          name: "Team 2",
          wins: 1,
          draws: 0,
          losses: 1,
          goalsFor: 2,
          goalsAgainst: 2,
          goalDifference: 0,
          points: 3,
        },
      ];
      const matches: Match[] = [
        {
          id: "m1",
          home_team_id: "1",
          away_team_id: "2",
          home_score: 2,
          away_score: 1,
          status: "finished",
        } as Match,
        {
          id: "m2",
          home_team_id: "1",
          away_team_id: "2",
          home_score: 2,
          away_score: 0,
          status: "finished",
        } as Match,
      ];
      expect(getMathematicalChampion(standings, matches)?.teamId).toBe("1");
    });

    it("breaks tie on Goal Difference when points are equal", () => {
      const standings: StandingRow[] = [
        {
          teamId: "1",
          name: "Team 1",
          wins: 1,
          draws: 0,
          losses: 1,
          goalsFor: 5,
          goalsAgainst: 1,
          goalDifference: 4,
          points: 3,
        },
        {
          teamId: "2",
          name: "Team 2",
          wins: 1,
          draws: 0,
          losses: 1,
          goalsFor: 2,
          goalsAgainst: 1,
          goalDifference: 1,
          points: 3,
        },
      ];
      const matches: Match[] = [
        {
          id: "m1",
          home_team_id: "1",
          away_team_id: "2",
          home_score: 5,
          away_score: 1,
          status: "finished",
        } as Match,
      ];
      expect(getMathematicalChampion(standings, matches)?.teamId).toBe("1");
    });

    it("breaks tie on Goals For when points and GD are equal", () => {
      const standings: StandingRow[] = [
        {
          teamId: "1",
          name: "Team 1",
          wins: 1,
          draws: 0,
          losses: 0,
          goalsFor: 4,
          goalsAgainst: 2,
          goalDifference: 2,
          points: 3,
        },
        {
          teamId: "2",
          name: "Team 2",
          wins: 1,
          draws: 0,
          losses: 0,
          goalsFor: 2,
          goalsAgainst: 0,
          goalDifference: 2,
          points: 3,
        },
      ];
      const matches: Match[] = [
        {
          id: "m1",
          home_team_id: "1",
          away_team_id: "2",
          home_score: 1,
          away_score: 0,
          status: "finished",
        } as Match,
      ];
      expect(getMathematicalChampion(standings, matches)?.teamId).toBe("1");
    });

    it("returns null on absolute tie (points, GD, and GF all equal)", () => {
      const standings: StandingRow[] = [
        {
          teamId: "1",
          name: "Team 1",
          wins: 1,
          draws: 1,
          losses: 0,
          goalsFor: 3,
          goalsAgainst: 1,
          goalDifference: 2,
          points: 4,
        },
        {
          teamId: "2",
          name: "Team 2",
          wins: 1,
          draws: 1,
          losses: 0,
          goalsFor: 3,
          goalsAgainst: 1,
          goalDifference: 2,
          points: 4,
        },
      ];
      const matches: Match[] = [
        {
          id: "m1",
          home_team_id: "1",
          away_team_id: "2",
          home_score: 1,
          away_score: 1,
          status: "finished",
        } as Match,
      ];
      expect(getMathematicalChampion(standings, matches)).toBeNull();
    });
  });

  describe("getMathematicalChampion - In-Progress Pelada (Remaining Matches)", () => {
    it("returns champion when leader is mathematically unreachable by all challengers", () => {
      // Team 1 has 7 points.
      // Team 2 has 1 point and 1 match left (max possible = 4 points).
      // Team 3 has 0 points and 1 match left (max possible = 3 points).
      const standings: StandingRow[] = [
        {
          teamId: "t1",
          name: "Team 1",
          wins: 2,
          draws: 1,
          losses: 0,
          goalsFor: 6,
          goalsAgainst: 1,
          goalDifference: 5,
          points: 7,
        },
        {
          teamId: "t2",
          name: "Team 2",
          wins: 0,
          draws: 1,
          losses: 1,
          goalsFor: 1,
          goalsAgainst: 3,
          goalDifference: -2,
          points: 1,
        },
        {
          teamId: "t3",
          name: "Team 3",
          wins: 0,
          draws: 0,
          losses: 1,
          goalsFor: 0,
          goalsAgainst: 3,
          goalDifference: -3,
          points: 0,
        },
      ];

      const matches: Match[] = [
        {
          id: "m1",
          home_team_id: "t1",
          away_team_id: "t2",
          home_score: 3,
          away_score: 1,
          status: "finished",
        } as Match,
        {
          id: "m2",
          home_team_id: "t1",
          away_team_id: "t3",
          home_score: 3,
          away_score: 0,
          status: "finished",
        } as Match,
        {
          id: "m3",
          home_team_id: "t1",
          away_team_id: "t2",
          home_score: 0,
          away_score: 0,
          status: "finished",
        } as Match,
        // Match 4 is still scheduled between t2 and t3
        {
          id: "m4",
          home_team_id: "t2",
          away_team_id: "t3",
          home_score: 0,
          away_score: 0,
          status: "scheduled",
        } as Match,
      ];

      const champ = getMathematicalChampion(standings, matches);
      expect(champ).not.toBeNull();
      expect(champ?.teamId).toBe("t1");
    });

    it("returns null if a challenger can mathematically tie the leader on points", () => {
      // Team 1 has 3 points (1 win).
      // Team 2 has 0 points and 1 match remaining against Team 3 (max 3 points).
      // If Team 2 wins, Team 2 ties Team 1 with 3 points and could win on GD!
      const standings: StandingRow[] = [
        {
          teamId: "t1",
          name: "Team 1",
          wins: 1,
          draws: 0,
          losses: 0,
          goalsFor: 2,
          goalsAgainst: 1,
          goalDifference: 1,
          points: 3,
        },
        {
          teamId: "t2",
          name: "Team 2",
          wins: 0,
          draws: 0,
          losses: 1,
          goalsFor: 1,
          goalsAgainst: 2,
          goalDifference: -1,
          points: 0,
        },
        {
          teamId: "t3",
          name: "Team 3",
          wins: 0,
          draws: 0,
          losses: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          goalDifference: 0,
          points: 0,
        },
      ];

      const matches: Match[] = [
        {
          id: "m1",
          home_team_id: "t1",
          away_team_id: "t2",
          home_score: 2,
          away_score: 1,
          status: "finished",
        } as Match,
        // Match 2 is scheduled
        {
          id: "m2",
          home_team_id: "t2",
          away_team_id: "t3",
          home_score: 0,
          away_score: 0,
          status: "scheduled",
        } as Match,
      ];

      expect(getMathematicalChampion(standings, matches)).toBeNull();
    });

    it("returns null if a challenger can surpass the leader on points", () => {
      // Team 1 has 4 points.
      // Team 2 has 3 points and 1 match remaining (max 6 points).
      const standings: StandingRow[] = [
        {
          teamId: "t1",
          name: "Team 1",
          wins: 1,
          draws: 1,
          losses: 0,
          goalsFor: 3,
          goalsAgainst: 1,
          goalDifference: 2,
          points: 4,
        },
        {
          teamId: "t2",
          name: "Team 2",
          wins: 1,
          draws: 0,
          losses: 1,
          goalsFor: 2,
          goalsAgainst: 2,
          goalDifference: 0,
          points: 3,
        },
      ];

      const matches: Match[] = [
        {
          id: "m1",
          home_team_id: "t1",
          away_team_id: "t2",
          home_score: 2,
          away_score: 1,
          status: "finished",
        } as Match,
        {
          id: "m2",
          home_team_id: "t2",
          away_team_id: "t1",
          home_score: 0,
          away_score: 0,
          status: "scheduled",
        } as Match,
      ];

      expect(getMathematicalChampion(standings, matches)).toBeNull();
    });

    it("correctly simulates direct matchups: Team 1 clinches when competitors cannot both get full points", () => {
      // Team 1 has 6 points from 2 matches and no remaining games.
      // Team 2 has 2 points.
      // Team 3 has 1 point.
      // Remaining match: Team 2 vs Team 3.
      // If Team 2 wins: Team 2 gets 5 pts, Team 3 gets 1 pt. Team 1 (6 pts) wins!
      // If Draw: Team 2 gets 3 pts, Team 3 gets 2 pts. Team 1 (6 pts) wins!
      // If Team 3 wins: Team 2 gets 2 pts, Team 3 gets 4 pts. Team 1 (6 pts) wins!
      // Under ALL scenarios, Team 1 has strictly the most points!
      const standings: StandingRow[] = [
        {
          teamId: "t1",
          name: "Team 1",
          wins: 2,
          draws: 0,
          losses: 0,
          goalsFor: 4,
          goalsAgainst: 1,
          goalDifference: 3,
          points: 6,
        },
        {
          teamId: "t2",
          name: "Team 2",
          wins: 0,
          draws: 2,
          losses: 1,
          goalsFor: 2,
          goalsAgainst: 3,
          goalDifference: -1,
          points: 2,
        },
        {
          teamId: "t3",
          name: "Team 3",
          wins: 0,
          draws: 1,
          losses: 1,
          goalsFor: 1,
          goalsAgainst: 3,
          goalDifference: -2,
          points: 1,
        },
      ];

      const matches: Match[] = [
        {
          id: "m1",
          home_team_id: "t1",
          away_team_id: "t2",
          home_score: 2,
          away_score: 1,
          status: "finished",
        } as Match,
        {
          id: "m2",
          home_team_id: "t1",
          away_team_id: "t3",
          home_score: 2,
          away_score: 0,
          status: "finished",
        } as Match,
        {
          id: "m3",
          home_team_id: "t2",
          away_team_id: "t3",
          home_score: 1,
          away_score: 1,
          status: "finished",
        } as Match,
        // Match 4: Team 2 vs Team 3 (last match)
        {
          id: "m4",
          home_team_id: "t2",
          away_team_id: "t3",
          home_score: 0,
          away_score: 0,
          status: "scheduled",
        } as Match,
      ];

      const champ = getMathematicalChampion(standings, matches);
      expect(champ).not.toBeNull();
      expect(champ?.teamId).toBe("t1");
    });

    it("returns the Final match winner in championship formats even if another team had more group points", () => {
      const standings: StandingRow[] = [
        {
          teamId: "t1",
          name: "Team 1",
          wins: 2,
          draws: 0,
          losses: 0,
          goalsFor: 4,
          goalsAgainst: 0,
          goalDifference: 4,
          points: 6,
        },
        {
          teamId: "t2",
          name: "Team 2",
          wins: 1,
          draws: 0,
          losses: 1,
          goalsFor: 2,
          goalsAgainst: 2,
          goalDifference: 0,
          points: 3,
        },
      ];

      const groupOnlyMatches: Match[] = [
        {
          id: "g1",
          home_team_id: "t1",
          away_team_id: "t2",
          home_score: 2,
          away_score: 0,
          status: "finished",
          stage: "group",
        } as Match,
      ];

      // While only in group stage of a championship, no champion is crowned yet
      expect(getMathematicalChampion(standings, groupOnlyMatches)).toBeNull();

      // Once the Final is finished and Team 2 wins (or wins on penalties via winner_team_id)
      const withFinalMatches: Match[] = [
        ...groupOnlyMatches,
        {
          id: "f1",
          home_team_id: "t1",
          away_team_id: "t2",
          home_score: 1,
          away_score: 1,
          status: "finished",
          stage: "final",
          winner_team_id: "t2",
        } as Match,
      ];

      expect(getMathematicalChampion(standings, withFinalMatches)?.teamId).toBe(
        "t2",
      );
    });
  });

  describe("formatGoalDifference, getTopPlayersByStat, stage and winner helpers", () => {
    it("formats goal difference with + for positive", () => {
      expect(formatGoalDifference(3)).toBe("+3");
      expect(formatGoalDifference(0)).toBe("0");
      expect(formatGoalDifference(-2)).toBe("-2");
    });

    it("finds top players by goals or assists including ties", () => {
      const stats = [
        { name: "A", goals: 0, assists: 0 },
        { name: "B", goals: 3, assists: 2 },
        { name: "C", goals: 3, assists: 5 },
        { name: "D", goals: 1, assists: 5 },
      ];
      expect(getTopPlayersByStat(stats, "goals").map((p) => p.name)).toEqual([
        "B",
        "C",
      ]);
      expect(getTopPlayersByStat(stats, "assists").map((p) => p.name)).toEqual([
        "C",
        "D",
      ]);
    });

    it("identifies knockout stages and translates stage labels", () => {
      const t = ((key: string, def?: string) =>
        def || key) as unknown as TFunction;
      expect(isKnockoutStage("regular")).toBe(false);
      expect(isKnockoutStage("group")).toBe(false);
      expect(isKnockoutStage("final")).toBe(true);

      expect(getMatchStageLabel(t, "group")).toBe("Fase de Grupos");
      expect(getMatchStageLabel(t, "semifinal_1")).toBe("Semifinal 1");
      expect(getMatchStageLabel(t, "semifinal_2")).toBe("Semifinal 2");
      expect(getMatchStageLabel(t, "third_place")).toBe("3º Lugar");
      expect(getMatchStageLabel(t, "final")).toBe("Final");
      expect(getMatchStageLabel(t, "regular")).toBeNull();
    });

    it("determines match winner team id for finished matches", () => {
      expect(
        getMatchWinnerTeamId({
          status: "scheduled",
          home_team_id: "h",
          away_team_id: "a",
        } as Match),
      ).toBeNull();
      expect(
        getMatchWinnerTeamId({
          status: "finished",
          home_team_id: "h",
          away_team_id: "a",
          home_score: 2,
          away_score: 1,
        } as Match),
      ).toBe("h");
      expect(
        getMatchWinnerTeamId({
          status: "finished",
          home_team_id: "h",
          away_team_id: "a",
          home_score: 1,
          away_score: 3,
        } as Match),
      ).toBe("a");
    });

    it("uses O(M+T) fallback when more than 7 unfinished matches remain", () => {
      const standings: StandingRow[] = [
        {
          teamId: "t1",
          name: "T1",
          wins: 10,
          draws: 0,
          losses: 0,
          goalsFor: 20,
          goalsAgainst: 2,
          goalDifference: 18,
          points: 30,
        },
        {
          teamId: "t2",
          name: "T2",
          wins: 1,
          draws: 0,
          losses: 9,
          goalsFor: 5,
          goalsAgainst: 20,
          goalDifference: -15,
          points: 3,
        },
      ];
      const finished: Match[] = Array.from({ length: 10 }, (_, idx) => ({
        id: `f-${idx}`,
        home_team_id: "t1",
        away_team_id: "t2",
        home_score: 2,
        away_score: 0,
        status: "finished",
        stage: "regular",
      })) as Match[];
      const unfinished: Match[] = Array.from({ length: 8 }, (_, idx) => ({
        id: `m-${idx}`,
        home_team_id: "t1",
        away_team_id: "t2",
        status: "scheduled",
        stage: "regular",
      })) as Match[];

      // t1 has 30 pts from finished matches, t2 has 0 + 8*3 = 24 < 30 -> t1 is champion
      expect(
        getMathematicalChampion(standings, [...finished, ...unfinished])
          ?.teamId,
      ).toBe("t1");

      // With only 1 finished win for t1 (3 pts), t2 can reach 24 >= 3 -> not yet champion
      expect(
        getMathematicalChampion(standings, [finished[0], ...unfinished]),
      ).toBeNull();
    });
  });
});
