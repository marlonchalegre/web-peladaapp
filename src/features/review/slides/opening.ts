import { drawPitchGround } from "../../../shared/share/playerCard";
import {
  MARGIN,
  STAGE_WIDTH,
  bounce,
  drawBall,
} from "../../../shared/share/stage";
import { firstName, playingTime } from "./format";
import { COLORS, type SlideFactory } from "./types";

export const coverSlide: SlideFactory = ({ review, name, t }) => {
  const hello = t("review.cover.hello", { name: firstName(name) });
  const line = t("review.cover.line");
  const digits = String(review.year);

  return {
    key: "cover",
    ink: COLORS.white,
    text: [hello, line, digits],
    paint(stage) {
      const { ctx, height } = stage;
      drawPitchGround(ctx, height);
      const bottom = stage.text(
        hello,
        MARGIN,
        430,
        { size: 104, weight: 900, stretch: "expanded", color: COLORS.white },
        0.2,
      );
      stage.text(
        line,
        MARGIN,
        bottom + 112,
        { size: 104, weight: 900, stretch: "expanded", color: "#8fd3a8" },
        0.4,
      );
      // The year in two rows, as tall as the space that is left.
      const top = bottom + 300;
      const size = Math.min(900, (height - top - 190) / 1.5);
      const halves = [digits.slice(0, 2), digits.slice(2)];
      halves.forEach((half, index) => {
        stage.line(
          half,
          MARGIN - 12,
          top + size * 0.72 * (index + 1) + index * 26,
          {
            size,
            weight: 900,
            stretch: "extra-condensed",
            color: index ? COLORS.gold : COLORS.white,
          },
          0.7 + index * 0.18,
        );
      });
      const fall = bounce(stage.linear(1.2, 1.4));
      const rest = height - 330;
      drawBall(
        ctx,
        STAGE_WIDTH - 230,
        -160 + (rest + 160) * fall,
        150,
        fall * 5,
      );
    },
  };
};

export const gamesSlide: SlideFactory = ({ review, t }) => {
  const { peladas, matches, minutes, teammates } = review.games;
  const title = t("review.games.title");
  const unit = t("review.games.peladas", { count: peladas });
  const time = playingTime(minutes, t);
  const facts = [
    { value: matches, label: t("review.games.matches", { count: matches }) },
    time,
    {
      value: teammates,
      label: t("review.games.teammates", { count: teammates }),
    },
  ].filter((fact) => fact.value > 0);

  return {
    key: "games",
    ink: COLORS.ink,
    text: [
      title,
      `${peladas} ${unit}`,
      ...facts.map((fact) => `${fact.value} ${fact.label}`),
    ],
    paint(stage) {
      const { ctx, height } = stage;
      stage.fill(COLORS.gold);
      const roll = stage.at(0.1, 1.8);
      drawBall(
        ctx,
        STAGE_WIDTH + 420 - 470 * roll,
        880,
        400,
        5 - roll * 5,
        "#ffc342",
        "#e08f00",
      );
      const end = stage.text(title, MARGIN, 420, {
        size: 78,
        weight: 900,
        stretch: "expanded",
        color: COLORS.ink,
      });
      const figure = Math.min(700, height - end - 960);
      const base = end + 70 + figure * 0.72;
      stage.line(
        String(stage.count(peladas, 0.2)),
        MARGIN - 10,
        base,
        {
          size: figure,
          weight: 900,
          stretch: "extra-condensed",
          color: COLORS.ink,
        },
        0.2,
      );
      stage.line(
        unit,
        MARGIN,
        base + 122,
        { size: 100, weight: 900, stretch: "expanded", color: COLORS.ink },
        0.35,
      );
      facts.forEach((fact, index) => {
        const y = height - 250 - (facts.length - 1 - index) * 128;
        const delay = 0.9 + index * 0.18;
        const value = String(stage.count(fact.value, delay));
        stage.line(
          value,
          MARGIN,
          y,
          {
            size: 124,
            weight: 900,
            stretch: "extra-condensed",
            color: COLORS.ink,
          },
          delay,
        );
        stage.line(
          fact.label,
          MARGIN + 230,
          y - 6,
          { size: 54, weight: 700, color: COLORS.ink },
          delay + 0.08,
        );
      });
    },
  };
};
