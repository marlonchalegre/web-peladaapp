import type { Team, User } from "../../../../shared/api/endpoints";
import type { PlayerWithUser } from "../../../peladas/components/teams/types";
import type { StandingRow } from "../../../peladas/utils/standingsUtils";
import type { PlayerStatRow } from "../../../peladas/components/PlayerStatsPanel";

/** Made-up players that fill the app's own components on the public page. */
const player = (
  id: string,
  name: string,
  position: "Goalkeeper" | "Defender" | "Midfielder" | "Striker",
  member_type: PlayerWithUser["member_type"] = "mensalista",
): PlayerWithUser => {
  const user: User = { id: "", name, username: id, position };
  return { id, user_id: "", organization_id: "", position, member_type, user };
};

export const TEAMS: Team[] = [
  { id: "orange", pelada_id: "", name: "Time 1" },
  { id: "blue", pelada_id: "", name: "Time 2" },
];

const SQUAD: { player: PlayerWithUser; score: number }[] = [
  { player: player("otavio", "Otávio Rocha", "Goalkeeper"), score: 7.1 },
  { player: player("bruno", "Bruno Sampaio", "Goalkeeper"), score: 6.6 },
  { player: player("davi", "Davi Falcão", "Defender"), score: 6.4 },
  { player: player("rafael", "Rafael Macedo", "Defender"), score: 6.9 },
  { player: player("murilo", "Murilo Viana", "Midfielder"), score: 7.3 },
  { player: player("italo", "Ítalo Teles", "Midfielder"), score: 7.0 },
  { player: player("caio", "Caio Prates", "Midfielder"), score: 6.2 },
  { player: player("heitor", "Heitor Luz", "Midfielder"), score: 6.5 },
  { player: player("danilo", "Danilo Leal", "Striker"), score: 6.4 },
  { player: player("wesley", "Wesley Nogueira", "Striker"), score: 6.3 },
];

/** Splits the squad: `first` lists who plays for team one. */
const split = (first: string[]) =>
  [true, false].map((wanted) => {
    const chosen = SQUAD.filter(
      ({ player: { id } }) => first.includes(id) === wanted,
    );
    return {
      players: chosen.map((entry) => entry.player),
      average:
        chosen.reduce((sum, entry) => sum + entry.score, 0) / chosen.length,
    };
  });

/** Draws with one of each position a side and averages 0.1 apart or less. */
export const DRAWS = [
  split(["otavio", "davi", "murilo", "caio", "danilo"]),
  split(["bruno", "rafael", "murilo", "caio", "wesley"]),
  split(["otavio", "rafael", "italo", "caio", "wesley"]),
  split(["bruno", "davi", "murilo", "italo", "wesley"]),
];

export const CONFIRMED: PlayerWithUser[] = [
  player("otavio", "Otávio Rocha", "Goalkeeper"),
  player("murilo", "Murilo Viana", "Midfielder"),
  player("danilo", "Danilo Leal", "Striker"),
  player("rafael", "Rafael Macedo", "Defender", "diarista"),
  player("italo", "Ítalo Teles", "Midfielder", "diarista"),
  player("tales", "Tales Antunes", "Striker", "convidado"),
];

const standing = (
  teamId: string,
  name: string,
  [wins, draws, losses]: [number, number, number],
  [goalsFor, goalsAgainst]: [number, number],
): StandingRow => ({
  teamId,
  name,
  wins,
  draws,
  losses,
  goalsFor,
  goalsAgainst,
  goalDifference: goalsFor - goalsAgainst,
});

export const STANDINGS: StandingRow[] = [
  standing("orange", "Time 1", [3, 1, 0], [8, 3]),
  standing("blue", "Time 2", [2, 1, 1], [6, 5]),
  standing("green", "Time 3", [0, 0, 4], [2, 8]),
];

const stat = (name: string, goals: number, assists: number): PlayerStatRow => ({
  playerId: name,
  name,
  goals,
  assists,
  ownGoals: 0,
  matchesPlayed: 4,
});

export const PLAYER_STATS: PlayerStatRow[] = [
  stat("Danilo Leal", 4, 1),
  stat("Ítalo Teles", 2, 3),
  stat("Murilo Viana", 2, 1),
];

export const CASH = {
  received: 1240,
  pending: 160,
  rows: [
    { name: "Otávio Rocha", type: "mensalista", amount: 80, paid: true },
    { name: "Murilo Viana", type: "mensalista", amount: 80, paid: true },
    { name: "Danilo Leal", type: "mensalista", amount: 80, paid: false },
    { name: "Rafael Macedo", type: "diarista", amount: 25, paid: true },
  ],
} as const;
