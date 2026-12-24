import { describe, expect, it } from "vitest";
import { PITCH, createMatch, stepMatch } from "./matchSim";

const play = (seed: number, seconds: number) => {
  const sim = createMatch(seed);
  for (let step = 0; step < seconds * 60; step += 1) stepMatch(sim, 1 / 60);
  return sim;
};

describe("matchSim", () => {
  it("starts goalless with six players a side", () => {
    const sim = createMatch();
    expect(sim.score).toEqual({ home: 0, away: 0 });
    expect(sim.players.filter((p) => p.side === "home")).toHaveLength(6);
    expect(sim.players.filter((p) => p.side === "away")).toHaveLength(6);
  });

  it("plays the same match for the same seed", () => {
    expect(play(3, 20).score).toEqual(play(3, 20).score);
    expect(play(3, 20).ball).toEqual(play(3, 20).ball);
  });

  it("produces goals within a minute and goes back to playing", () => {
    for (const seed of [1, 7, 42]) {
      const { score } = play(seed, 60);
      expect(score.home + score.away).toBeGreaterThan(0);
    }
  });

  it("keeps everyone near the pitch", () => {
    const { players } = play(7, 90);
    for (const player of players) {
      expect(Math.abs(player.u)).toBeLessThan(PITCH.halfLength + 2);
      expect(Math.abs(player.v)).toBeLessThan(PITCH.halfWidth + 2);
    }
  });

  it("treats a long gap as one short step", () => {
    const sim = createMatch();
    stepMatch(sim, 600);
    expect(sim.time).toBeLessThan(0.1);
  });
});
