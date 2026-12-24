import condensedUrl from "./fonts/archivo-black-condensed.woff2";
import expandedUrl from "./fonts/archivo-black-expanded.woff2";

/** Width every story is drawn at. The height follows the screen or the export. */
export const STAGE_WIDTH = 1080;
export const STORY_HEIGHT = 1920;
/** Text and figures stay inside this margin. */
export const MARGIN = 84;

type Stretch = "extra-condensed" | "normal" | "expanded";

export interface Type {
  size: number;
  weight?: number;
  stretch?: Stretch;
  color?: string;
  align?: CanvasTextAlign;
}

/**
 * Some versions of Safari ignore the width of a font on a canvas and draw every
 * figure too wide. These two cuts are files of their own, already at the right
 * width; Archivo follows them for the letters they do not have.
 */
const CUTS: Partial<Record<Stretch, { family: string; url: string }>> = {
  "extra-condensed": { family: "Archivo Story Condensed", url: condensedUrl },
  expanded: { family: "Archivo Story Expanded", url: expandedUrl },
};

export const fontOf = ({ size, weight = 600, stretch = "normal" }: Type) => {
  const cut = CUTS[stretch];
  return `${weight} ${stretch} ${size}px ${cut ? `"${cut.family}", ` : ""}Archivo, system-ui, sans-serif`;
};

let cutsLoading: Promise<unknown> | null = null;

const loadCuts = () => {
  cutsLoading ??= Promise.allSettled(
    Object.values(CUTS).map(async ({ family, url }) => {
      const face = new FontFace(family, `url(${url})`, { weight: "900" });
      document.fonts.add(await face.load());
    }),
  );
  return cutsLoading;
};

/** A canvas does not wait for web fonts: load every cut before drawing. */
export async function loadStageFonts(): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.allSettled([
    loadCuts(),
    ...[
      fontOf({ size: 40, weight: 600 }),
      fontOf({ size: 40, weight: 700 }),
      "900 expanded 40px Archivo",
    ].map((font) => document.fonts.load(font)),
  ]);
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const easeOut = (value: number) => 1 - (1 - clamp(value)) ** 4;
/** Falls, hits the ground and settles after two short bounces. */
export function bounce(value: number): number {
  const x = clamp(value);
  if (x < 0.5) return 4 * x * x;
  if (x < 0.8) return 1 - 0.16 * (1 - ((x - 0.65) / 0.15) ** 2);
  return 1 - 0.04 * (1 - ((x - 0.9) / 0.1) ** 2);
}

/** Breaks a text in lines no wider than `maxWidth`, as measured by `widthOf`. */
export function wrapText(
  text: string,
  maxWidth: number,
  widthOf: (line: string) => number,
): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines.length - 1;
    const joined = last < 0 ? word : `${lines[last]} ${word}`;
    if (last >= 0 && widthOf(joined) <= maxWidth) lines[last] = joined;
    else lines.push(word);
  }
  return lines;
}

/**
 * A story being drawn. `time` is the age of the slide in seconds: the same
 * painting animates on the screen and, given a late time, comes out finished in
 * the exported image.
 */
export class Stage {
  constructor(
    readonly ctx: CanvasRenderingContext2D,
    readonly height: number,
    readonly time: number,
  ) {}

  /** Progress of something that starts at `delay` and takes `duration`. */
  at(delay: number, duration = 0.7): number {
    return easeOut((this.time - delay) / duration);
  }

  linear(delay: number, duration: number): number {
    return clamp((this.time - delay) / duration);
  }

  /** Share of a cycle that repeats every `seconds`, halfway when finished. */
  loop(seconds: number): number {
    return Number.isFinite(this.time) ? (this.time % seconds) / seconds : 0.25;
  }

  measure(text: string, type: Type): number {
    this.ctx.font = fontOf(type);
    return this.ctx.measureText(text).width;
  }

  /** The largest size up to `type.size` that fits the text in `maxWidth`. */
  fit(text: string, type: Type, maxWidth: number): Type {
    const width = this.measure(text, type);
    return width <= maxWidth
      ? type
      : { ...type, size: Math.floor((type.size * maxWidth) / width) };
  }

  /** The text cut with an ellipsis where it stops fitting `maxWidth`. */
  shorten(text: string, type: Type, maxWidth: number): string {
    if (this.measure(text, type) <= maxWidth) return text;
    let end = text.length - 1;
    while (end > 1 && this.measure(`${text.slice(0, end)}…`, type) > maxWidth)
      end -= 1;
    return `${text.slice(0, end).trimEnd()}…`;
  }

  /** One line of text coming up from behind its own baseline. */
  line(text: string, x: number, y: number, type: Type, delay = 0): void {
    const shown = this.at(delay);
    if (shown <= 0) return;
    const { ctx } = this;
    ctx.save();
    if (shown < 1) {
      ctx.beginPath();
      ctx.rect(0, y - type.size, STAGE_WIDTH, type.size * 1.26);
      ctx.clip();
    }
    ctx.font = fontOf(type);
    ctx.fillStyle = type.color ?? "#ffffff";
    ctx.textAlign = type.align ?? "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(text, x, y + (1 - shown) * type.size * 1.2);
    ctx.restore();
  }

  /** A text over as many lines as it needs. Returns the last baseline. */
  text(
    text: string,
    x: number,
    y: number,
    type: Type & { leading?: number; maxWidth?: number },
    delay = 0,
  ): number {
    const maxWidth = type.maxWidth ?? STAGE_WIDTH - MARGIN * 2;
    const leading = type.size * (type.leading ?? 1.08);
    const lines = wrapText(text, maxWidth, (line) => this.measure(line, type));
    lines.forEach((line, index) =>
      this.line(line, x, y + index * leading, type, delay + index * 0.09),
    );
    return y + Math.max(0, lines.length - 1) * leading;
  }

  /** A number that counts up to its value. */
  count(value: number, delay = 0, duration = 1.3): number {
    return Math.round(value * this.at(delay, duration));
  }

  fill(color: string | CanvasGradient): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, STAGE_WIDTH, this.height);
  }
}

/** A football: a chalk sphere with its five-sided patches. */
export function drawBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation = 0,
  skin = "#ffffff",
  ink = "#17181a",
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.clip();
  ctx.rotate(rotation);
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.lineWidth = radius * 0.07;
  const patch = (cx: number, cy: number, size: number, turn: number) => {
    ctx.beginPath();
    for (let corner = 0; corner < 5; corner += 1) {
      const angle = turn + (corner * Math.PI * 2) / 5;
      ctx.lineTo(cx + Math.cos(angle) * size, cy + Math.sin(angle) * size);
    }
    ctx.closePath();
    ctx.fill();
  };
  patch(0, 0, radius * 0.36, -Math.PI / 2);
  for (let index = 0; index < 5; index += 1) {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / 5;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    ctx.beginPath();
    ctx.moveTo(cos * radius * 0.36, sin * radius * 0.36);
    ctx.lineTo(cos * radius * 0.7, sin * radius * 0.7);
    ctx.stroke();
    patch(cos * radius * 1.02, sin * radius * 1.02, radius * 0.38, angle);
  }
  ctx.restore();
}

/** The brand: the centre spot of a pitch and the address of the app. */
export function drawSignature(
  stage: Stage,
  y: number,
  color: string,
  detail?: string,
): void {
  const { ctx } = stage;
  ctx.save();
  ctx.translate(MARGIN, y - 41);
  ctx.beginPath();
  ctx.roundRect(0, 0, 54, 54, 13);
  ctx.fillStyle = "#146b3a";
  ctx.fill();
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(27, 27, 14, 0, Math.PI * 2);
  ctx.moveTo(0, 27);
  ctx.lineTo(13, 27);
  ctx.moveTo(41, 27);
  ctx.lineTo(54, 27);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(27, 27, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#f2a100";
  ctx.fill();
  ctx.restore();
  stage.line("minhapelada.app", MARGIN + 74, y, {
    size: 40,
    weight: 700,
    color,
  });
  if (detail)
    stage.line(detail, STAGE_WIDTH - MARGIN, y, {
      size: 40,
      weight: 700,
      color,
      align: "right",
    });
}
