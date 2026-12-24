import { drawAvatar } from "../../../shared/share/loadAvatar";
import { MARGIN, STAGE_WIDTH, type Stage } from "../../../shared/share/stage";
import { initialsOf } from "./format";
import type { SlideContext } from "./types";

const WIDTH = STAGE_WIDTH - MARGIN * 2;
const GAP = 34;
/** Beyond this a row only gains air, so that the figure leaves room for names. */
const TALLEST = 158;
const WIDEST_PITCH = 200;
/** A long name shrinks down to this before it is cut. */
const SMALLEST_NAME = 40;

export interface PersonRow {
  user_id: string;
  name: string;
  /** Goes before the name, as in "2º". */
  place?: string;
  value: number;
  /** Right after the figure, as in "40%". */
  unit?: string;
  /** Second line, smaller. */
  detail?: string | null;
  /** The person the review is about. */
  own?: boolean;
}

export interface RowLook {
  ink: string;
  bar: string;
  ownBar?: string;
  figure: string;
  avatar: { background: string; text: string };
}

/** People from top to bottom, each over a bar as long as their figure. */
export function drawPeople(
  stage: Stage,
  rows: PersonRow[],
  photos: SlideContext["photos"],
  look: RowLook,
  box: { top: number; bottom: number; longest: number; delay: number },
): void {
  const { ctx } = stage;
  const pitch = Math.min(WIDEST_PITCH, (box.bottom - box.top) / rows.length);
  const tall = Math.min(TALLEST, pitch * 0.9);
  const figure = {
    size: tall * 0.82,
    weight: 900,
    stretch: "extra-condensed",
    color: look.figure,
    align: "right",
  } as const;
  const figureOf = (row: PersonRow, value = row.value) =>
    `${value}${row.unit ?? ""}`;
  // The figures have a column of their own, so no bar ends behind one.
  const column = Math.max(
    ...rows.map((row) => stage.measure(figureOf(row), figure)),
  );
  const reach = WIDTH - column - GAP;
  rows.forEach((row, index) => {
    const delay = box.delay + index * 0.16;
    const shown = stage.at(delay, 0.8);
    if (shown <= 0) return;
    const y = box.top + index * pitch;
    const middle = y + tall / 2;
    ctx.fillStyle = (row.own && look.ownBar) || look.bar;
    ctx.beginPath();
    ctx.roundRect(
      MARGIN,
      y,
      tall + (reach - tall) * (row.value / box.longest) * shown,
      tall,
      tall / 2,
    );
    ctx.fill();
    drawAvatar(
      ctx,
      photos.get(row.user_id) ?? null,
      initialsOf(row.name),
      { x: MARGIN + tall / 2, y: middle, radius: tall * 0.43 * shown },
      look.avatar,
    );
    stage.line(
      figureOf(row, stage.count(row.value, delay)),
      STAGE_WIDTH - MARGIN,
      middle + figure.size * 0.35,
      figure,
      delay,
    );
    const left = MARGIN + tall + GAP / 2;
    const room = MARGIN + reach - left - GAP / 2;
    const label = [row.place, row.name].filter(Boolean).join(" ");
    const regular = {
      size: Math.min(54, tall * 0.5),
      weight: 800,
      color: look.ink,
    };
    const name = {
      ...regular,
      size: Math.max(
        Math.min(SMALLEST_NAME, regular.size),
        stage.fit(label, regular, room).size,
      ),
    };
    stage.line(
      stage.shorten(label, name, room),
      left,
      middle + (row.detail ? -4 : name.size * 0.34),
      name,
      delay + 0.1,
    );
    if (row.detail)
      stage.line(
        row.detail,
        left,
        middle + 48,
        stage.fit(row.detail, { size: 40, weight: 600, color: look.ink }, room),
        delay + 0.18,
      );
  });
}
