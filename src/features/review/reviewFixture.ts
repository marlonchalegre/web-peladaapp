import type { FullReview } from "./slides/types";

const mate = (
  user_id: string,
  name: string,
  together: number,
  peladas: number,
) => ({
  user_id,
  name,
  avatar_filename: null,
  together,
  peladas,
});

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
    longest_drought: {
      peladas: 7,
      from: "2026-03-04T22:00:00Z",
      to: "2026-04-15T22:00:00Z",
      ended_at: "2026-04-22T22:00:00Z",
    },
    drought_ranking: [
      {
        user_id: "u3",
        name: "Caio Lima",
        avatar_filename: null,
        peladas: 12,
        rank: 1,
      },
      {
        user_id: "u4",
        name: "Duda Reis",
        avatar_filename: null,
        peladas: 9,
        rank: 2,
      },
      {
        user_id: "u1",
        name: "Ana Prado",
        avatar_filename: null,
        peladas: 7,
        rank: 3,
      },
    ],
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
  company: {
    most: [
      mate("u3", "Caio Lima", 14, 28),
      mate("u2", "Bia Souza", 10, 25),
      mate("u5", "Edu Reis", 11, 30),
    ],
    least: [
      mate("u4", "Duda Reis", 0, 22),
      mate("u6", "Gil Nunes", 1, 15),
      mate("u7", "Hugo Dias", 3, 19),
    ],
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
