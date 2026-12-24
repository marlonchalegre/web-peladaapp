import { PITCH, type MatchSim, type SimPlayer } from "./matchSim";

export interface SceneColors {
  home: string;
  away: string;
  ball: string;
  grass: string;
}

export interface SceneView {
  width: number;
  height: number;
  /** Where the far and near edges of the pitch sit, as shares of the height. */
  far: number;
  near: number;
  /** -1 to 1; the camera leans this way. */
  sway: number;
}

interface Point {
  x: number;
  y: number;
  /** Pixels per metre at this depth. */
  scale: number;
}

type Project = (u: number, v: number, h?: number) => Point;

interface Paper {
  u: number;
  v: number;
  h: number;
  du: number;
  dv: number;
  dh: number;
  turn: number;
  color: string;
}

const CHALK = "#f6f4ee";
const NIGHT = "#07130d";
const SKINS = ["#7a4a2e", "#c58d63", "#9b6241", "#e0ac83", "#5b3521"];
const HAIR = ["#17181a", "#2a1b12", "#17181a", "#4a2f1b", "#0f0f10"];

/**
 * Wide screens watch from the side, like television; tall ones from behind a
 * goal, so the pitch fills the picture both ways.
 */
function createProjection(view: SceneView): Project {
  const tall = view.height > view.width * 1.05;
  const camera = tall
    ? { height: 11, back: 11, tilt: 0.42 }
    : { height: 15, back: 15, tilt: 0.5 };
  const cos = Math.cos(camera.tilt);
  const sin = Math.sin(camera.tilt);
  const cameraX = view.sway * 2.2;
  const depthOf = (z: number, h: number) => {
    const y = h - camera.height;
    const forward = z + camera.back;
    return {
      rise: y * cos + forward * sin,
      depth: Math.max(1, forward * cos - y * sin),
    };
  };
  const length = tall ? PITCH.halfLength * 2 : PITCH.halfWidth * 2;
  const near = depthOf(0, 0);
  const far = depthOf(length, 0);
  // Two edges on known rows of the screen give the zoom and the vertical centre.
  const nearSlope = near.rise / near.depth;
  const farSlope = far.rise / far.depth;
  const zoom =
    ((view.near - view.far) * view.height) /
    Math.max(0.01, farSlope - nearSlope);
  const centre = view.far * view.height + zoom * farSlope;

  return (u, v, h = 0) => {
    const x = tall ? v : u;
    const z = tall ? u + PITCH.halfLength : PITCH.halfWidth - v;
    const { rise, depth } = depthOf(z, h);
    const scale = zoom / depth;
    return {
      x: view.width / 2 + (x - cameraX) * scale,
      y: centre - rise * scale,
      scale,
    };
  };
}

const withAlpha = (hex: string, alpha: number) => {
  const value = Math.round(Math.min(1, Math.max(0, alpha)) * 255);
  return `${hex}${value.toString(16).padStart(2, "0")}`;
};

function trace(ctx: CanvasRenderingContext2D, points: Point[], close = false) {
  ctx.beginPath();
  points.forEach(({ x, y }, index) =>
    index ? ctx.lineTo(x, y) : ctx.moveTo(x, y),
  );
  if (close) ctx.closePath();
}

const arc = (
  project: Project,
  u: number,
  v: number,
  radius: number,
  from: number,
  to: number,
) =>
  Array.from({ length: 33 }, (_, index) => {
    const angle = from + ((to - from) * index) / 32;
    return project(u + Math.cos(angle) * radius, v + Math.sin(angle) * radius);
  });

function drawSky(ctx: CanvasRenderingContext2D, view: SceneView) {
  const { width, height } = view;
  const horizon = view.far * height;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#050d09");
  sky.addColorStop(1, "#12402a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon + 2);

  // Two hills with the lights of the neighbourhood.
  const ridge = (share: number, phase: number) => (x: number) =>
    horizon -
    height *
      share *
      (0.55 +
        0.3 * Math.sin((x / width) * 5.2 + phase) +
        0.15 * Math.sin((x / width) * 13 + phase * 2));
  const hills = [
    { top: ridge(0.13, 1.1), color: "#0b2417", lights: 90 },
    { top: ridge(0.075, 3.4), color: "#081a11", lights: 70 },
  ];
  hills.forEach(({ top, color, lights }, layer) => {
    ctx.beginPath();
    ctx.moveTo(0, horizon + 2);
    for (let x = 0; x <= width + 12; x += 12) ctx.lineTo(x, top(x));
    ctx.lineTo(width, horizon + 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    for (let index = 0; index < lights; index += 1) {
      const across = (Math.sin(index * 127.1 + layer * 31) * 43758.5) % 1;
      const down = (Math.sin(index * 311.7 + layer * 17) * 24634.6) % 1;
      const x = Math.abs(across) * width;
      const from = top(x) + 5;
      const y = from + Math.abs(down) * Math.max(0, horizon - from - 4);
      ctx.fillStyle =
        index % 4 ? "rgba(255,205,130,0.45)" : "rgba(246,244,238,0.55)";
      ctx.fillRect(x, y, index % 5 ? 1.4 : 2.2, index % 5 ? 1.4 : 2.2);
    }
  });
}

function drawGround(
  ctx: CanvasRenderingContext2D,
  view: SceneView,
  project: Project,
  colors: SceneColors,
) {
  const { width, height } = view;
  const horizon = view.far * height;
  const ground = ctx.createLinearGradient(0, horizon, 0, height);
  ground.addColorStop(0, "#0a2116");
  ground.addColorStop(1, NIGHT);
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizon, width, height - horizon);

  const { halfLength, halfWidth } = PITCH;
  const quad = (u1: number, v1: number, u2: number, v2: number) => [
    project(u1, v1),
    project(u2, v1),
    project(u2, v2),
    project(u1, v2),
  ];
  const bands = 10;
  const step = (halfLength * 2) / bands;
  for (let band = 0; band < bands; band += 1) {
    const from = -halfLength + band * step;
    trace(ctx, quad(from, -halfWidth, from + step + 0.03, halfWidth), true);
    ctx.fillStyle = band % 2 ? colors.grass : "#1f7a48";
    ctx.fill();
  }

  // Floodlight pool: bright in the middle, night at the corners.
  const centre = project(0, 0);
  ctx.save();
  trace(ctx, quad(-halfLength, -halfWidth, halfLength, halfWidth), true);
  ctx.clip();
  const pool = ctx.createRadialGradient(
    centre.x,
    centre.y,
    0,
    centre.x,
    centre.y,
    Math.max(width, height) * 0.62,
  );
  pool.addColorStop(0, "rgba(190,255,200,0.2)");
  pool.addColorStop(0.45, "rgba(60,140,90,0.02)");
  pool.addColorStop(1, "rgba(3,14,8,0.72)");
  ctx.fillStyle = pool;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  ctx.strokeStyle = "rgba(246,244,238,0.72)";
  ctx.lineWidth = Math.max(1, centre.scale * 0.1);
  ctx.lineJoin = "round";
  trace(ctx, quad(-halfLength, -halfWidth, halfLength, halfWidth), true);
  ctx.stroke();
  trace(ctx, [project(0, -halfWidth), project(0, halfWidth)]);
  ctx.stroke();
  trace(ctx, arc(project, 0, 0, 3.2, 0, Math.PI * 2));
  ctx.stroke();
  for (const end of [-1, 1]) {
    trace(
      ctx,
      arc(project, end * halfLength, 0, 6, Math.PI / 2, Math.PI * 1.5).map(
        (_, index) => {
          const angle = Math.PI / 2 + (Math.PI * index) / 32;
          return project(
            end * halfLength + end * Math.cos(angle) * 6,
            Math.sin(angle) * 6.6,
          );
        },
      ),
    );
    ctx.stroke();
  }
}

function drawGoal(
  ctx: CanvasRenderingContext2D,
  project: Project,
  end: number,
) {
  const { halfLength, goalHalfWidth: w, goalHeight: h } = PITCH;
  const line = end * halfLength;
  const back = end * (halfLength + 1.5);
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = "rgba(246,244,238,0.28)";
  ctx.beginPath();
  const segment = (from: Point, to: Point) => {
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
  };
  for (let share = 0; share <= 1.001; share += 0.125) {
    const v = -w + share * w * 2;
    segment(project(line, v, h), project(back, v, h * 0.75));
    segment(project(back, v, h * 0.75), project(back, v, 0));
    segment(
      project(back, -w, h * 0.75 * share),
      project(back, w, h * 0.75 * share),
    );
    for (const side of [-w, w])
      segment(
        project(line, side, h * share),
        project(back, side, h * 0.75 * share),
      );
  }
  ctx.stroke();
  ctx.strokeStyle = CHALK;
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1.6, project(line, 0).scale * 0.13);
  trace(ctx, [
    project(line, -w, 0),
    project(line, -w, h),
    project(line, w, h),
    project(line, w, 0),
  ]);
  ctx.stroke();
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  project: Project,
  player: SimPlayer,
  index: number,
  colors: SceneColors,
  cheering: boolean,
) {
  const speed = Math.hypot(player.speedU, player.speedV);
  const effort = Math.min(1, speed / 5);
  const jump = cheering ? Math.abs(Math.sin(player.stride * 1.2 + index)) : 0;
  const feet = project(player.u, player.v, jump * 0.45);
  const ground = project(player.u, player.v);
  const ahead = project(player.u + player.speedU, player.v + player.speedV);
  const m = feet.scale;
  const facing = ahead.x >= ground.x ? 1 : -1;
  const sideways = Math.min(1, Math.abs(ahead.x - ground.x) / (m * 3 || 1));

  // Four towers, four shadows.
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(2,14,8,0.26)";
  ctx.lineWidth = m * 0.34;
  for (const [du, dv] of [
    [1.25, 0.8],
    [-1.25, 0.8],
    [1, -0.7],
    [-1, -0.7],
  ]) {
    trace(ctx, [ground, project(player.u + du, player.v + dv)]);
    ctx.stroke();
  }

  const at = (x: number, y: number): Point => ({
    x: feet.x + x * m * facing,
    y: feet.y - y * m,
    scale: m,
  });
  const limb = (points: Point[], size: number, color: string) => {
    trace(ctx, points);
    ctx.lineWidth = size * m;
    ctx.strokeStyle = color;
    ctx.stroke();
  };

  const swing = Math.sin(player.stride) * effort * (0.25 + sideways * 0.35);
  const lift = Math.cos(player.stride) * effort;
  const lean = effort * sideways * 0.16;
  const skin = SKINS[index % SKINS.length];
  const shirt = player.isKeeper
    ? player.side === "home"
      ? "#e9e4d6"
      : "#24272b"
    : colors[player.side];
  const shorts = player.side === "home" ? "#f6f4ee" : "#101f33";

  ctx.lineJoin = "round";
  for (const [direction, raise] of [
    [-1, Math.max(0, -lift)],
    [1, Math.max(0, lift)],
  ]) {
    const hip = at(direction * 0.07, 0.88);
    const knee = at(
      direction * (0.07 + swing * 0.75) + 0.05,
      0.5 + raise * 0.1,
    );
    const foot = at(
      direction * (0.08 + swing * 1.25) - raise * 0.18,
      0.04 + raise * 0.26,
    );
    limb([hip, knee, foot], 0.15, skin);
    limb(
      [
        at(
          ((knee.x - feet.x) / (m * facing)) * 0.5 +
            ((foot.x - feet.x) / (m * facing)) * 0.5,
          ((feet.y - knee.y) / m) * 0.5 + ((feet.y - foot.y) / m) * 0.5,
        ),
        foot,
      ],
      0.16,
      shirt,
    );
    limb(
      [
        hip,
        at(
          ((hip.x + knee.x) / 2 - feet.x) / (m * facing),
          (feet.y - (hip.y + knee.y) / 2) / m,
        ),
      ],
      0.25,
      shorts,
    );
  }
  const raisedArms = cheering ? 1 : 0;
  const arm = (direction: number) => {
    const shoulder = at(lean + direction * 0.17, 1.4);
    const elbow = at(
      lean + direction * (0.3 - swing * 0.5),
      1.14 + raisedArms * 0.55,
    );
    const hand = at(
      lean + direction * (0.26 - swing * 0.9) + 0.1,
      0.95 + raisedArms * 1.05,
    );
    limb([shoulder, elbow, hand], 0.1, skin);
    limb([shoulder, elbow], 0.15, shirt);
  };
  arm(-1);
  limb([at(0, 0.96), at(lean, 1.36)], 0.4, shirt);
  // Light from the towers on the shoulder.
  limb([at(-0.12, 1), at(lean - 0.12, 1.4)], 0.06, "rgba(255,255,255,0.35)");
  arm(1);

  const head = at(lean * 1.5, 1.73);
  ctx.beginPath();
  ctx.arc(head.x, head.y, m * 0.155, 0, Math.PI * 2);
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(
    head.x - facing * m * 0.02,
    head.y - m * 0.03,
    m * 0.16,
    Math.PI * 0.98,
    Math.PI * 2.02,
  );
  ctx.fillStyle = HAIR[index % HAIR.length];
  ctx.fill();
}

function drawTowers(ctx: CanvasRenderingContext2D, view: SceneView) {
  const { width, height } = view;
  const base = view.far * height;
  const top = Math.max(26, base * 0.34);
  const size = Math.min(1.25, Math.max(0.62, width / 1200));
  for (const x of [width * 0.06, width * 0.94]) {
    ctx.strokeStyle = "#0d2a1b";
    ctx.lineWidth = 5 * size;
    trace(ctx, [
      { x, y: base + 4, scale: 1 },
      { x, y: top, scale: 1 },
    ]);
    ctx.stroke();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const glow = ctx.createRadialGradient(x, top, 0, x, top, 330 * size);
    glow.addColorStop(0, "rgba(255,246,214,0.55)");
    glow.addColorStop(0.12, "rgba(214,255,224,0.2)");
    glow.addColorStop(1, "rgba(120,220,160,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    for (let row = 0; row < 2; row += 1)
      for (let column = -1; column <= 1; column += 1) {
        const lampX = x + column * 17 * size;
        const lampY = top + (row - 0.5) * 16 * size;
        const lamp = ctx.createRadialGradient(
          lampX,
          lampY,
          0,
          lampX,
          lampY,
          15 * size,
        );
        lamp.addColorStop(0, "rgba(255,255,255,1)");
        lamp.addColorStop(0.35, "rgba(255,250,226,0.75)");
        lamp.addColorStop(1, "rgba(255,240,190,0)");
        ctx.fillStyle = lamp;
        ctx.fillRect(lampX - 20, lampY - 20, 40, 40);
      }
    ctx.restore();
  }
}

/** Draws the match. Keeps only what outlives a frame: ball trail and paper. */
export class MatchRenderer {
  private trail: { u: number; v: number; h: number }[] = [];
  private paper: Paper[] = [];
  private lastTime = 0;
  private celebrated = false;

  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly colors: SceneColors,
  ) {}

  draw(sim: MatchSim, view: SceneView) {
    const { ctx, colors } = this;
    const dt = Math.min(0.05, Math.max(0, sim.time - this.lastTime));
    this.lastTime = sim.time;
    const project = createProjection(view);

    drawSky(ctx, view);
    drawTowers(ctx, view);
    drawGround(ctx, view, project, colors);
    this.drawGoalWash(sim, view, project);

    const figures: { depth: number; paint: () => void }[] = [
      ...[-1, 1].map((end) => ({
        depth: project(end * PITCH.halfLength, 0).y,
        paint: () => drawGoal(ctx, project, end),
      })),
      ...sim.players.map((player, index) => ({
        depth: project(player.u, player.v).y,
        paint: () =>
          drawPlayer(
            ctx,
            project,
            player,
            index,
            colors,
            sim.celebration?.side === player.side && !player.isKeeper,
          ),
      })),
      {
        depth: project(sim.ball.u, sim.ball.v).y + 0.5,
        paint: () => this.drawBall(sim, project),
      },
    ];
    figures.sort((a, b) => a.depth - b.depth).forEach(({ paint }) => paint());
    this.drawPaper(sim, project, dt);
  }

  private drawBall(sim: MatchSim, project: Project) {
    const { ctx, colors } = this;
    const { ball } = sim;
    this.trail.push({ ...ball });
    if (this.trail.length > 18) this.trail.shift();

    const spot = project(ball.u, ball.v);
    ctx.fillStyle = "rgba(2,14,8,0.45)";
    ctx.beginPath();
    ctx.ellipse(
      spot.x,
      spot.y,
      spot.scale * 0.24,
      spot.scale * 0.1,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    ctx.lineCap = "round";
    if (sim.flight)
      for (let index = 1; index < this.trail.length; index += 1) {
        const from = this.trail[index - 1];
        const to = this.trail[index];
        const share = index / this.trail.length;
        ctx.strokeStyle = withAlpha(colors.ball, share * 0.6);
        ctx.lineWidth = spot.scale * 0.34 * share;
        trace(ctx, [
          project(from.u, from.v, from.h + 0.2),
          project(to.u, to.v, to.h + 0.2),
        ]);
        ctx.stroke();
      }

    const centre = project(ball.u, ball.v, ball.h + 0.2);
    const radius = Math.max(3, centre.scale * 0.21);
    const skin = ctx.createRadialGradient(
      centre.x - radius * 0.35,
      centre.y - radius * 0.4,
      radius * 0.1,
      centre.x,
      centre.y,
      radius,
    );
    skin.addColorStop(0, "#fff6d8");
    skin.addColorStop(0.45, colors.ball);
    skin.addColorStop(1, "#9a5f00");
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(centre.x, centre.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawGoalWash(sim: MatchSim, view: SceneView, project: Project) {
    if (!sim.celebration) return;
    const { ctx, colors } = this;
    const { side, elapsed } = sim.celebration;
    const end = side === "home" ? 1 : -1;
    const mouth = project(end * PITCH.halfLength, 0, 1);
    const reach = Math.max(view.width, view.height) * (0.3 + elapsed * 0.5);
    const strength = Math.max(0, 0.75 - elapsed * 0.34);
    const wash = ctx.createRadialGradient(
      mouth.x,
      mouth.y,
      0,
      mouth.x,
      mouth.y,
      reach,
    );
    wash.addColorStop(0, withAlpha(colors[side], strength));
    wash.addColorStop(1, withAlpha(colors[side], 0));
    // The grass takes the colour of the goal; the night sky stays blue.
    const horizon = project(PITCH.halfLength, 0).y;
    ctx.fillStyle = wash;
    ctx.fillRect(0, horizon, view.width, view.height - horizon);
  }

  private drawPaper(sim: MatchSim, project: Project, dt: number) {
    const { ctx, colors } = this;
    if (sim.celebration && !this.celebrated) {
      const end = sim.celebration.side === "home" ? 1 : -1;
      const shades = [colors[sim.celebration.side], CHALK, colors.ball];
      for (let index = 0; index < 130; index += 1)
        this.paper.push({
          u: end * PITCH.halfLength,
          v: (Math.random() - 0.5) * 7,
          h: 0.6 + Math.random(),
          du: -end * (1 + Math.random() * 8),
          dv: (Math.random() - 0.5) * 9,
          dh: 5 + Math.random() * 7,
          turn: Math.random() * 6,
          color: shades[index % shades.length],
        });
    }
    this.celebrated = Boolean(sim.celebration);
    this.paper = this.paper.filter((piece) => piece.h > 0);
    for (const piece of this.paper) {
      piece.dh = Math.max(-2.4, piece.dh - 11 * dt);
      piece.u += piece.du * dt;
      piece.v += piece.dv * dt;
      piece.h += piece.dh * dt;
      piece.du *= 1 - dt * 0.9;
      piece.dv *= 1 - dt * 0.9;
      piece.turn += dt * 9;
      const { x, y, scale } = project(piece.u, piece.v, Math.max(0, piece.h));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(piece.turn * 0.4);
      ctx.fillStyle = piece.color;
      ctx.fillRect(
        -scale * 0.12,
        -scale * 0.07 * Math.cos(piece.turn),
        scale * 0.24,
        scale * 0.14 * Math.cos(piece.turn),
      );
      ctx.restore();
    }
  }
}
