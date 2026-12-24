import type { TFunction } from "i18next";
import type { YearReview } from "../../../shared/api/endpoints";
import type { Stage } from "../../../shared/share/stage";

/** A season with at least one pelada: every section below is there. */
export type FullReview = Extract<YearReview, { has_data: true }>;

export interface SlideContext {
  review: FullReview;
  userId: string;
  name: string;
  initials: string;
  photo: ImageBitmap | null;
  /** Photos of the people the review mentions, by user id. */
  photos: ReadonlyMap<string, ImageBitmap | null>;
  locale: string;
  t: TFunction;
}

export interface Slide {
  key: string;
  /** Color of the controls that sit over the slide. */
  ink: string;
  /** Everything the picture says, for whoever cannot see it. */
  text: string[];
  paint: (stage: Stage) => void;
}

/** Null when the season has nothing to tell in that chapter. */
export type SlideFactory = (context: SlideContext) => Slide | null;

export const COLORS = {
  ink: "#17181a",
  chalk: "#f6f4ee",
  white: "#ffffff",
  gold: "#f2a100",
  orange: "#c9591c",
  blue: "#1f5f9c",
  green: "#146b3a",
  pitch: "#123c26",
  night: "#0a2417",
  terracotta: "#a8452a",
};
