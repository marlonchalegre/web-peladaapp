import { drawAvatar } from "./loadAvatar";
import { MARGIN, STAGE_WIDTH, Stage, drawSignature } from "./stage";

export interface CardStat {
  key: string;
  label: string;
  value: string | number;
}

export interface CardData {
  name: string;
  /** Line under the name: username, position or the title of the season. */
  subtitle: string;
  initials: string;
  photo: ImageBitmap | null;
  rating: CardStat;
  stats: CardStat[];
}

export const CARD_WIDTH = 760;
export const CARD_HEIGHT = 1100;

const INK = "#2a1a00";
const PITCH = "#0d2e1d";
const GOLD = "#ffd363";

/** Same outline as the card of the profile, in shares of its size. */
const OUTLINE = [
  [0, 0.06],
  [0.12, 0.06],
  [0.2, 0],
  [0.8, 0],
  [0.88, 0.06],
  [1, 0.06],
  [1, 0.84],
  [0.5, 1],
  [0, 0.84],
];

function traceCard(ctx: CanvasRenderingContext2D, inset = 0) {
  const width = CARD_WIDTH - inset * 2;
  const height = CARD_HEIGHT - inset * 2;
  ctx.beginPath();
  for (const [x, y] of OUTLINE)
    ctx.lineTo(inset + x * width, inset + y * height);
  ctx.closePath();
}

/** The gold card of a player, with its top left corner at the origin. */
export function drawPlayerCard(
  ctx: CanvasRenderingContext2D,
  { name, subtitle, initials, photo, rating, stats }: CardData,
): void {
  const stage = new Stage(ctx, CARD_HEIGHT, Infinity);
  ctx.save();
  ctx.lineJoin = "round";
  traceCard(ctx);
  ctx.fillStyle = "#f2a100";
  ctx.fill();
  traceCard(ctx, 9);
  ctx.clip();
  const foil = ctx.createRadialGradient(560, 200, 0, 560, 200, 980);
  foil.addColorStop(0, "#fff3c9");
  foil.addColorStop(0.34, "#ffd363");
  foil.addColorStop(0.68, "#f2a100");
  foil.addColorStop(1, "#d98a00");
  ctx.fillStyle = foil;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = -CARD_HEIGHT; x < CARD_WIDTH; x += 30) {
    ctx.moveTo(x, CARD_HEIGHT);
    ctx.lineTo(x + CARD_HEIGHT * 0.47, 0);
  }
  ctx.stroke();

  const value = String(rating.value);
  stage.line(
    value,
    72,
    300,
    stage.fit(
      value,
      { size: 200, weight: 900, stretch: "extra-condensed", color: INK },
      240,
    ),
  );
  // Low enough for the tail of a decimal comma.
  stage.line(rating.label, 74, 374, { size: 34, weight: 700, color: INK });
  drawAvatar(
    ctx,
    photo,
    initials,
    { x: 510, y: 276, radius: 176 },
    { background: PITCH, text: GOLD },
  );

  const nameType = stage.fit(
    name,
    { size: 82, weight: 900, stretch: "expanded", color: INK, align: "center" },
    CARD_WIDTH - 100,
  );
  stage.line(name, CARD_WIDTH / 2, 582, nameType);
  stage.line(
    subtitle,
    CARD_WIDTH / 2,
    640,
    stage.fit(
      subtitle,
      { size: 38, weight: 600, color: INK, align: "center" },
      CARD_WIDTH - 110,
    ),
  );
  const column = (CARD_WIDTH - 120) / stats.length;
  stats.forEach((stat, index) => {
    const x = 60 + column * (index + 0.5);
    stage.line(String(stat.value), x, 800, {
      size: 118,
      weight: 900,
      stretch: "extra-condensed",
      color: INK,
      align: "center",
    });
    stage.line(stat.label, x, 850, {
      size: 36,
      weight: 600,
      color: INK,
      align: "center",
    });
  });
  stage.line("minhapelada.app", CARD_WIDTH / 2, 958, {
    size: 32,
    weight: 700,
    color: INK,
    align: "center",
  });
  ctx.restore();
}

/** Mown grass under the floodlight, the ground of every pitch in the app. */
export function drawPitchGround(
  ctx: CanvasRenderingContext2D,
  height: number,
): void {
  const horizon = -height * 0.35;
  ctx.fillStyle = "#123c26";
  ctx.fillRect(0, 0, STAGE_WIDTH, height);
  const centre = STAGE_WIDTH / 2;
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let stripe = -9; stripe < 9; stripe += 2) {
    ctx.beginPath();
    ctx.moveTo(centre, horizon);
    ctx.lineTo(centre + stripe * 230, height);
    ctx.lineTo(centre + (stripe + 1) * 230, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.13)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(centre, height * 0.62, 400, 330, 0, 0, Math.PI * 2);
  ctx.moveTo(-10, height * 0.62);
  ctx.lineTo(STAGE_WIDTH + 10, height * 0.62);
  ctx.stroke();
  const glow = ctx.createRadialGradient(
    STAGE_WIDTH * 0.8,
    -80,
    0,
    STAGE_WIDTH * 0.8,
    -80,
    height * 0.7,
  );
  glow.addColorStop(0, "rgba(190,235,205,0.34)");
  glow.addColorStop(1, "rgba(190,235,205,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STAGE_WIDTH, height);
}

/** The card on the pitch, in the shape of a story. */
export function drawCardStory(
  ctx: CanvasRenderingContext2D,
  height: number,
  card: CardData,
): void {
  drawPitchGround(ctx, height);
  drawSignature(new Stage(ctx, height, Infinity), 316, "#ffffff");
  ctx.save();
  const scale = (STAGE_WIDTH - MARGIN * 2) / CARD_WIDTH;
  ctx.translate(MARGIN, (height - CARD_HEIGHT * scale) / 2 + 40);
  ctx.scale(scale, scale);
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 90;
  ctx.shadowOffsetY = 40;
  traceCard(ctx);
  ctx.fillStyle = "#f2a100";
  ctx.fill();
  ctx.shadowColor = "transparent";
  drawPlayerCard(ctx, card);
  ctx.restore();
}
