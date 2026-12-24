import type { FullReview } from "./slides/types";

/** A full season, for tests. */
export const fullReview: FullReview = {
  year: 2026,
  has_data: true,
  group: { id: "g", name: "Quarta FC", players: 20 },
  games: { peladas: 30, matches: 120, minutes: 900, teammates: 18 },
  scoring: {
    goals: 12,
    assists: 5,
    goals_rank: 2,
    assists_rank: 15,
    group_goals: 200,
    goals_share: 0.06,
    decisive_wins: 3,
    best_night: {
      pelada_id: "p1",
      scheduled_at: "2026-07-01T22:00:00Z",
      goals: 3,
      assists: 1,
    },
  },
  results: {
    wins: 50,
    draws: 30,
    losses: 40,
    titles: 6,
    longest_unbeaten: 9,
    nights: [
      { pelada_id: "p1", scheduled_at: "2026-07-01T22:00:00Z", position: 1 },
    ],
  },
  partner: {
    user_id: "u2",
    name: "Bia Souza",
    avatar_filename: null,
    given: 2,
    received: 4,
    goals: 6,
  },
  lucky_teammate: {
    user_id: "u3",
    name: "Caio Lima",
    avatar_filename: null,
    matches: 20,
    count: 14,
  },
  nemesis: {
    user_id: "u4",
    name: "Duda Reis",
    avatar_filename: null,
    matches: 18,
    count: 11,
  },
  attendance: {
    present: 30,
    total: 34,
    longest_streak: 12,
    months: [0, 2, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2],
  },
  rating: {
    average: 7.4,
    best: { pelada_id: "p1", scheduled_at: "2026-07-01T22:00:00Z", score: 9.8 },
    by_month: [
      { month: 6, score: 7 },
      { month: 7, score: 8 },
    ],
    mvp_count: 2,
    garcom_count: 0,
  },
  style: "scorer",
};
