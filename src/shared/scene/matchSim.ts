/**
 * A small five-a-side match that plays itself. Pure and seeded: the scene draws
 * it, the tests run it without a screen. Distances are metres, time is seconds.
 * `u` runs along the pitch (home attacks towards +u), `v` across it, `h` is up.
 */
export const PITCH = {
  halfLength: 20,
  halfWidth: 12,
  goalHalfWidth: 2.6,
  goalHeight: 2.3,
} as const;

export type Side = "home" | "away";

export interface SimPlayer {
  side: Side;
  isKeeper: boolean;
  /** Place in the formation, for a team attacking towards +u. */
  baseU: number;
  baseV: number;
  u: number;
  v: number;
  speedU: number;
  speedV: number;
  /** Advances with the distance run; drives the legs. */
  stride: number;
}

export interface SimBall {
  u: number;
  v: number;
  h: number;
}

interface Flight {
  from: SimBall;
  to: SimBall;
  elapsed: number;
  duration: number;
  arc: number;
  /** Who controls the ball when it lands; `null` when it ends in the net. */
  receiver: number | null;
  scorer: number;
}

export interface MatchSim {
  players: SimPlayer[];
  ball: SimBall;
  score: Record<Side, number>;
  /** Seconds since the last goal while the scorers celebrate. */
  celebration: { side: Side; scorer: number; elapsed: number } | null;
  carrier: number | null;
  flight: Flight | null;
  time: number;
  nextDecision: number;
  random: () => number;
}

const FORMATION: [number, number][] = [
  [-19, 0],
  [-11, -5],
  [-10, 5.5],
  [-3, -6.5],
  [-2, 3],
  [5, -1],
];

const CELEBRATION_SECONDS = 3;
const MAX_STEP = 0.05;

const seeded = (seed: number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const attackOf = (side: Side) => (side === "home" ? 1 : -1);

const distance = (
  a: { u: number; v: number },
  b: { u: number; v: number },
): number => Math.hypot(a.u - b.u, a.v - b.v);

export function createMatch(seed = 7): MatchSim {
  const players = (["home", "away"] as const).flatMap((side) =>
    FORMATION.map(([baseU, baseV], index): SimPlayer => {
      const attack = attackOf(side);
      return {
        side,
        isKeeper: index === 0,
        baseU,
        baseV,
        u: baseU * attack + 2 * attack,
        v: baseV * attack,
        speedU: 0,
        speedV: 0,
        stride: index,
      };
    }),
  );
  return {
    players,
    ball: { u: 3, v: -1, h: 0 },
    score: { home: 0, away: 0 },
    celebration: null,
    carrier: 5,
    flight: null,
    time: 0,
    nextDecision: 1,
    random: seeded(seed),
  };
}

const closest = (
  sim: MatchSim,
  point: { u: number; v: number },
  accept: (player: SimPlayer) => boolean,
): number | null => {
  let best: number | null = null;
  let bestDistance = Infinity;
  sim.players.forEach((player, index) => {
    if (!accept(player)) return;
    const gap = distance(player, point);
    if (gap < bestDistance) {
      best = index;
      bestDistance = gap;
    }
  });
  return best;
};

function launch(
  sim: MatchSim,
  to: SimBall,
  speed: number,
  arc: number,
  receiver: number | null,
) {
  const scorer = sim.carrier ?? 0;
  sim.flight = {
    from: { ...sim.ball },
    to,
    elapsed: 0,
    duration: Math.max(0.25, distance(sim.ball, to) / speed),
    arc,
    receiver,
    scorer,
  };
  sim.carrier = null;
}

function shoot(sim: MatchSim, shooter: SimPlayer) {
  const { random } = sim;
  const attack = attackOf(shooter.side);
  if (random() < 0.6) {
    launch(
      sim,
      {
        u: (PITCH.halfLength + 1) * attack,
        v: (random() < 0.5 ? -1 : 1) * (1.1 + random() * 1.1),
        h: 0.3 + random() * 1.4,
      },
      21,
      0.4,
      null,
    );
    return;
  }
  const keeper = sim.players.findIndex(
    (player) => player.isKeeper && player.side !== shooter.side,
  );
  const { u, v } = sim.players[keeper];
  launch(sim, { u, v, h: 0.9 }, 20, 0.5, keeper);
}

function pass(sim: MatchSim, passer: SimPlayer) {
  const { random } = sim;
  const attack = attackOf(passer.side);
  let target: number | null = null;
  let best = -Infinity;
  sim.players.forEach((mate, index) => {
    if (mate.side !== passer.side || mate.isKeeper || mate === passer) return;
    const gap = distance(mate, passer);
    const worth =
      (mate.u - passer.u) * attack * 0.6 -
      Math.abs(gap - 9) * 0.5 +
      random() * 7;
    if (worth > best) {
      best = worth;
      target = index;
    }
  });
  if (target === null) return;
  const mate = sim.players[target];
  const lead = 0.5;
  const landing = {
    u: clamp(mate.u + mate.speedU * lead + attack, -18, 18),
    v: clamp(mate.v + mate.speedV * lead, -10.5, 10.5),
    h: 0,
  };
  const rival = closest(
    sim,
    landing,
    (player) => player.side !== passer.side && !player.isKeeper,
  );
  const cut =
    rival !== null &&
    distance(sim.players[rival], landing) < 3 &&
    random() < 0.22;
  const gap = distance(passer, landing);
  launch(sim, landing, 14, gap > 11 ? 2.6 : 0.15, cut ? rival : target);
}

function decide(sim: MatchSim, carrier: SimPlayer) {
  const attack = attackOf(carrier.side);
  const toGoal = distance(carrier, { u: PITCH.halfLength * attack, v: 0 });
  if (!carrier.isKeeper && toGoal < 13 && sim.random() < (toGoal < 8 ? 1 : 0.6))
    shoot(sim, carrier);
  else pass(sim, carrier);
}

function moveBall(sim: MatchSim, dt: number) {
  const { flight, ball } = sim;
  if (flight) {
    flight.elapsed += dt;
    const progress = Math.min(1, flight.elapsed / flight.duration);
    ball.u = flight.from.u + (flight.to.u - flight.from.u) * progress;
    ball.v = flight.from.v + (flight.to.v - flight.from.v) * progress;
    ball.h =
      flight.from.h +
      (flight.to.h - flight.from.h) * progress +
      flight.arc * 4 * progress * (1 - progress);
    if (progress < 1) return;
    sim.flight = null;
    if (flight.receiver === null) {
      const { side } = sim.players[flight.scorer];
      sim.score[side] += 1;
      sim.celebration = { side, scorer: flight.scorer, elapsed: 0 };
      return;
    }
    sim.carrier = flight.receiver;
    sim.nextDecision = sim.time + 0.7 + sim.random() * 1.1;
    return;
  }
  if (sim.carrier === null) return;
  const carrier = sim.players[sim.carrier];
  const speed = Math.hypot(carrier.speedU, carrier.speedV) || 1;
  const ease = Math.min(1, dt * 14);
  const reach = 0.7 + Math.sin(carrier.stride * 2) * 0.15;
  ball.u += (carrier.u + (carrier.speedU / speed) * reach - ball.u) * ease;
  ball.v += (carrier.v + (carrier.speedV / speed) * reach - ball.v) * ease;
  ball.h += (0 - ball.h) * ease;
}

function targetOf(sim: MatchSim, player: SimPlayer, index: number) {
  const { ball, celebration, flight } = sim;
  const attack = attackOf(player.side);

  if (celebration) {
    if (celebration.side !== player.side || player.isKeeper)
      return { u: player.baseU * attack, v: player.baseV * attack, pace: 2.2 };
    const spread = (index % 6) * 1.05;
    return {
      u: 14 * attack + Math.cos(spread) * 1.5,
      v: -7 + Math.sin(spread) * 1.5,
      pace: 6,
    };
  }
  if (player.isKeeper)
    return {
      u: (-PITCH.halfLength + 1.2) * attack,
      v: clamp(ball.v * 0.3, -2, 2),
      pace: 3.4,
    };
  if (sim.carrier === index)
    return { u: 19 * attack, v: Math.sin(sim.time * 0.9) * 5, pace: 5 };
  if (flight?.receiver === index)
    return { u: flight.to.u, v: flight.to.v, pace: 7 };

  const owner = sim.carrier ?? flight?.receiver ?? null;
  const attacking = owner !== null && sim.players[owner].side === player.side;
  const presser =
    !attacking &&
    closest(
      sim,
      ball,
      (rival) => rival.side === player.side && !rival.isKeeper,
    ) === index;
  if (presser) return { u: ball.u - attack * 1.1, v: ball.v, pace: 5.4 };

  const push = attacking ? 4 : -2;
  return {
    u: clamp(player.baseU * attack + ball.u * 0.6 + push * attack, -17, 17),
    v: clamp(
      player.baseV * attack * 0.95 +
        ball.v * 0.28 +
        Math.sin(sim.time * 0.7 + index) * 1.5,
      -10.5,
      10.5,
    ),
    pace: 4.8,
  };
}

function movePlayers(sim: MatchSim, dt: number) {
  sim.players.forEach((player, index) => {
    const target = targetOf(sim, player, index);
    const gapU = target.u - player.u;
    const gapV = target.v - player.v;
    const gap = Math.hypot(gapU, gapV) || 1;
    const pace = Math.min(target.pace, gap * 2);
    let wantU = (gapU / gap) * pace;
    let wantV = (gapV / gap) * pace;
    // Nobody stands on anybody.
    sim.players.forEach((other) => {
      if (other === player) return;
      const near = distance(player, other);
      if (near > 1.3 || near === 0) return;
      wantU += ((player.u - other.u) / near) * 2.4;
      wantV += ((player.v - other.v) / near) * 2.4;
    });
    const ease = Math.min(1, dt * 5);
    player.speedU += (wantU - player.speedU) * ease;
    player.speedV += (wantV - player.speedV) * ease;
    player.u += player.speedU * dt;
    player.v += player.speedV * dt;
    player.stride += Math.hypot(player.speedU, player.speedV) * dt * 2.3;
  });
}

function kickOff(sim: MatchSim, side: Side) {
  sim.celebration = null;
  sim.ball = { u: 0, v: 0, h: 0 };
  sim.carrier = sim.players.findIndex(
    (player) => player.side === side && player.baseU === 5,
  );
  sim.nextDecision = sim.time + 1.2;
}

/** Moves the match forward. Long gaps (a hidden tab) count as one short step. */
export function stepMatch(sim: MatchSim, seconds: number) {
  const dt = Math.min(MAX_STEP, seconds);
  sim.time += dt;

  if (sim.celebration) {
    sim.celebration.elapsed += dt;
    sim.ball.h = Math.max(0, sim.ball.h - dt * 4);
    if (sim.celebration.elapsed > CELEBRATION_SECONDS)
      kickOff(sim, sim.celebration.side === "home" ? "away" : "home");
  } else if (sim.carrier !== null && sim.time > sim.nextDecision) {
    decide(sim, sim.players[sim.carrier]);
  }
  movePlayers(sim, dt);
  moveBall(sim, dt);
}
