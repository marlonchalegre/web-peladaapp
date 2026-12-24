import type { ReviewMate } from "../../../shared/api/endpoints";
import { MARGIN } from "../../../shared/share/stage";
import { drawPeople, type RowLook } from "./people";
import {
  COLORS,
  type Slide,
  type SlideContext,
  type SlideFactory,
} from "./types";

/** Fewer people than this is not a list. */
const MIN_PEOPLE = 3;

interface Look extends RowLook {
  key: string;
  ground: string;
}

function companySlide(
  { review, photos, t }: SlideContext,
  people: ReviewMate[],
  look: Look,
): Slide | null {
  if (people.length < MIN_PEOPLE) return null;
  const title = t(`review.company.${look.key}`);
  const note = t("review.company.note");
  const shareOf = (mate: ReviewMate) =>
    Math.round((100 * mate.together) / mate.peladas);
  const rows = people.map((mate) => ({
    ...mate,
    value: shareOf(mate),
    unit: "%",
    detail: t("review.company.peladas", {
      count: mate.peladas,
      together: mate.together,
    }),
  }));
  // Both lists share the scale, so the short bars of one mean something.
  const longest = Math.max(
    1,
    ...[...review.company.most, ...people].map(shareOf),
  );

  return {
    key: look.key,
    ink: look.ink,
    text: [
      title,
      note,
      ...rows.map((row) => `${row.name}, ${row.value}%, ${row.detail}`),
    ],
    paint(stage) {
      const { height } = stage;
      stage.fill(look.ground);
      const titled = stage.text(title, MARGIN, 420, {
        size: 78,
        weight: 900,
        stretch: "expanded",
        color: look.ink,
      });
      const top =
        stage.text(
          note,
          MARGIN,
          titled + 84,
          { size: 46, weight: 700, color: look.ink },
          0.15,
        ) + 60;
      drawPeople(stage, rows, photos, look, {
        top,
        bottom: height - 290,
        longest,
        delay: 0.3,
      });
    },
  };
}

export const regularsSlide: SlideFactory = (context) =>
  companySlide(context, context.review.company.most, {
    key: "regulars",
    ground: COLORS.gold,
    ink: COLORS.ink,
    bar: "rgba(255,255,255,0.36)",
    figure: COLORS.ink,
    avatar: { background: COLORS.pitch, text: COLORS.gold },
  });

export const strangersSlide: SlideFactory = (context) =>
  companySlide(context, context.review.company.least, {
    key: "strangers",
    ground: COLORS.ink,
    ink: COLORS.white,
    bar: "rgba(255,255,255,0.16)",
    figure: "#ffd363",
    avatar: { background: COLORS.chalk, text: COLORS.ink },
  });
