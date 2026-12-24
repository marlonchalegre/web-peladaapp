import {
  STAGE_WIDTH,
  STORY_HEIGHT,
  Stage,
  drawSignature,
} from "../../../shared/share/stage";
import { attackSlide, nightSlide, partnerSlide } from "./attack";
import { regularsSlide, strangersSlide } from "./company";
import { styleSlide, summarySlide } from "./closing";
import { droughtSlide } from "./drought";
import { coverSlide, gamesSlide } from "./opening";
import { attendanceSlide, ratingSlide } from "./season";
import { resultsSlide, rivalsSlide } from "./table";
import type { Slide, SlideContext, SlideFactory } from "./types";

export type { Slide, SlideContext } from "./types";

const CHAPTERS: SlideFactory[] = [
  coverSlide,
  gamesSlide,
  attackSlide,
  nightSlide,
  partnerSlide,
  regularsSlide,
  strangersSlide,
  resultsSlide,
  droughtSlide,
  rivalsSlide,
  attendanceSlide,
  ratingSlide,
  styleSlide,
  summarySlide,
];

/** The chapters this season can fill, in the order they are told. */
export const buildSlides = (context: SlideContext): Slide[] =>
  CHAPTERS.map((chapter) => chapter(context)).filter((slide) => slide !== null);

export function paintSlide(
  ctx: CanvasRenderingContext2D,
  slide: Slide,
  height: number,
  time: number,
  year: number,
): void {
  slide.paint(new Stage(ctx, height, time));
  drawSignature(
    new Stage(ctx, height, Infinity),
    270,
    slide.ink,
    slide.key === "cover" ? undefined : String(year),
  );
}

/** The finished slide in the size Instagram and WhatsApp expect of a story. */
export function renderStory(slide: Slide, year: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = STAGE_WIDTH;
  canvas.height = STORY_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  paintSlide(ctx, slide, STORY_HEIGHT, Infinity, year);
  return canvas;
}
