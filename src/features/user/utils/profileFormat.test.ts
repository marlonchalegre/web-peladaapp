import { describe, it, expect } from "vitest";
import type { TFunction } from "i18next";
import { formatRating, formatSkill, toRecentMatchRows } from "./profileFormat";
import type { ProfileRecentPelada } from "../../../shared/api/endpoints";

/** Prints the key and what is interpolated into it. */
const t = ((key: string, values?: Record<string, unknown> | string) =>
  values && typeof values === "object"
    ? `${key.split(".").pop()}:${Object.values(values).join()}`
    : key.split(".").pop()) as unknown as TFunction;

describe("profileFormat", () => {
  describe("formatRating / formatSkill", () => {
    it("renders one decimal with a pt-BR comma", () => {
      expect(formatRating(7.4)).toBe("7,4");
      expect(formatSkill(4.0)).toBe("4,0");
      expect(formatRating(10)).toBe("10,0");
    });

    it("falls back to a dash for nullish values", () => {
      expect(formatRating(null)).toBe("—");
      expect(formatRating(undefined)).toBe("—");
      expect(formatSkill(null)).toBe("—");
      expect(formatSkill(undefined)).toBe("—");
    });
  });

  describe("toRecentMatchRows", () => {
    const basePelada: ProfileRecentPelada = {
      id: "p1",
      scheduled_at: "2026-09-09T19:00:00Z",
      matches_count: 4,
      players_count: 22,
      champion_team_name: "Time 2",
      organization_id: "o1",
      organization_name: "100Fôlego",
    };

    it("returns an empty list for undefined input", () => {
      expect(toRecentMatchRows(undefined, t)).toEqual([]);
    });

    it("renders the player's own line with team, position and MVP badge", () => {
      const [row] = toRecentMatchRows(
        [
          {
            ...basePelada,
            user: {
              player_id: "pl1",
              player_name: "Igor",
              team_name: "Time 2",
              team_position: 1,
              goals: 2,
              assists: 1,
              own_goals: 0,
              score: 9.1,
              is_mvp: true,
              is_garcom: false,
            },
          },
        ],
        t,
      );
      expect(row.date).toMatch(/^\d{2}\/\d{2}$/);
      expect(row.group).toBe("100Fôlego");
      expect(row.desc).toBe("goals:2 · assists:1");
      expect(row.sub).toBe("Time 2 · place:1");
      expect(row.badge).toBe("mvp");
      expect(row.score).toBe("9,1");
    });

    it("prefers the garçom badge when the player was not MVP", () => {
      const [row] = toRecentMatchRows(
        [
          {
            ...basePelada,
            user: {
              player_id: "pl1",
              player_name: "Igor",
              team_name: "Time 1",
              team_position: 2,
              goals: 0,
              assists: 3,
              own_goals: 0,
              score: null,
              is_mvp: false,
              is_garcom: true,
            },
          },
        ],
        t,
      );
      expect(row.badge).toBe("garcom");
      expect(row.score).toBe("—");
    });

    it("falls back to champion info when the user did not play", () => {
      const [row] = toRecentMatchRows([basePelada], t);
      expect(row.desc).toBe("champion:Time 2");
      expect(row.sub).toBe("");
      expect(row.badge).toBeNull();
      expect(row.score).toBe("—");
    });

    it("falls back to 'Não jogou' when there is no user line and no champion", () => {
      const [row] = toRecentMatchRows(
        [{ ...basePelada, champion_team_name: null }],
        t,
      );
      expect(row.desc).toBe("didnt_play");
    });

    it("uses the location as the subtitle when the user did not play", () => {
      const [row] = toRecentMatchRows(
        [
          {
            ...basePelada,
            champion_team_name: null,
            location: "Arena Vila Nova",
          },
        ],
        t,
      );
      expect(row.sub).toBe("Arena Vila Nova");
    });

    it("renders a placeholder date when scheduled_at is missing or invalid", () => {
      const [missing] = toRecentMatchRows(
        [{ ...basePelada, scheduled_at: null }],
        t,
      );
      expect(missing.date).toBe("--");
      const [invalid] = toRecentMatchRows(
        [{ ...basePelada, scheduled_at: "not-a-date" }],
        t,
      );
      expect(invalid.date).toBe("--");
    });
  });
});
