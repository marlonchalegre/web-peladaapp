import { MARGIN, STAGE_WIDTH, drawBall } from "../../../shared/share/stage";
import { longDate } from "./format";
import { drawPeople } from "./people";
import { COLORS, type SlideFactory } from "./types";

const WIDTH = STAGE_WIDTH - MARGIN * 2;
/** Two peladas without a title are an ordinary week, not a drought. */
const MIN_PELADAS = 3;
/** Fewer people than this is not a ranking. */
const MIN_PEOPLE = 3;

export const droughtSlide: SlideFactory = ({
  review,
  userId,
  photos,
  locale,
  t,
}) => {
  const { longest_drought: drought, drought_ranking: ranking } = review.results;
  if (!drought || drought.peladas < MIN_PELADAS) return null;
  const { peladas, from, ended_at } = drought;
  const title = t("review.drought.title");
  const unit = t("review.drought.unit", { count: peladas });
  const period = ended_at
    ? t("review.drought.ended", {
        from: longDate(from, locale),
        date: longDate(ended_at, locale),
      })
    : t("review.drought.ongoing", { from: longDate(from, locale) });
  const listed = t("review.drought.ranking");
  const rows = (ranking.length < MIN_PEOPLE ? [] : ranking).map((person) => ({
    user_id: person.user_id,
    name: person.name,
    place: t("review.drought.place", { rank: person.rank }),
    value: person.peladas,
    own: person.user_id === userId,
  }));

  return {
    key: "drought",
    ink: COLORS.ink,
    text: [
      title,
      `${peladas} ${unit}`,
      period,
      ...(rows.length ? [listed] : []),
      ...rows.map((row) => `${row.place} ${row.name}, ${row.value}`),
    ],
    paint(stage) {
      const { ctx, height } = stage;
      stage.fill("#dcb873");
      const end = stage.text(title, MARGIN, 420, {
        size: 78,
        weight: 900,
        stretch: "expanded",
        color: COLORS.ink,
      });
      const base = end + 290;
      const figure = {
        size: 340,
        weight: 900,
        stretch: "extra-condensed",
        color: COLORS.terracotta,
      } as const;
      stage.line(
        String(stage.count(peladas, 0.2)),
        MARGIN - 6,
        base,
        figure,
        0.2,
      );
      const beside = stage.measure(String(peladas), figure) + 28;
      stage.text(
        unit,
        MARGIN + beside,
        base - 100,
        {
          size: 66,
          weight: 800,
          color: COLORS.ink,
          maxWidth: WIDTH - beside,
        },
        0.45,
      );
      stage.line(
        period,
        MARGIN,
        base + 82,
        stage.fit(period, { size: 50, weight: 700, color: COLORS.ink }, WIDTH),
        0.6,
      );

      // A dusty ball for each pelada and, when it came, the gold one.
      const total = peladas + (ended_at ? 1 : 0);
      const slot = Math.min(86, WIDTH / total);
      for (let index = 0; index < total; index += 1) {
        const landed = stage.at(0.7 + (index / total) * 0.9, 0.6);
        if (landed <= 0) continue;
        const gold = index === peladas;
        drawBall(
          ctx,
          MARGIN + slot * (index + 0.5),
          base + 164,
          slot * 0.44 * landed,
          index,
          gold ? COLORS.gold : "#efe0bd",
          gold ? COLORS.ink : "#a98c57",
        );
      }
      if (!rows.length) return;
      stage.line(
        listed,
        MARGIN,
        base + 304,
        stage.fit(listed, { size: 54, weight: 800, color: COLORS.ink }, WIDTH),
        1.3,
      );
      drawPeople(
        stage,
        rows,
        photos,
        {
          ink: COLORS.ink,
          bar: "rgba(255,255,255,0.36)",
          ownBar: COLORS.gold,
          figure: COLORS.ink,
          avatar: { background: COLORS.terracotta, text: COLORS.white },
        },
        {
          top: base + 336,
          bottom: Math.min(height - 270, base + 336 + rows.length * 150),
          longest: Math.max(...rows.map((row) => row.value)),
          delay: 1.4,
        },
      );
    },
  };
};
