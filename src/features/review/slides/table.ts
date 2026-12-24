import { MARGIN, STAGE_WIDTH } from "../../../shared/share/stage";
import { COLORS, type SlideFactory } from "./types";

const WIDTH = STAGE_WIDTH - MARGIN * 2;

export const resultsSlide: SlideFactory = ({ review, t }) => {
  const { wins, draws, losses, titles, longest_unbeaten, nights } =
    review.results;
  if (wins + draws + losses === 0) return null;
  const title = t("review.results.title");
  const bars = [
    {
      value: wins,
      label: t("review.results.wins", { count: wins }),
      color: COLORS.green,
    },
    {
      value: draws,
      label: t("review.results.draws", { count: draws }),
      color: "#a39d8c",
    },
    {
      value: losses,
      label: t("review.results.losses", { count: losses }),
      color: COLORS.orange,
    },
  ];
  const highest = Math.max(...bars.map((bar) => bar.value));
  const facts = [
    titles > 0 && t("review.results.titles", { count: titles }),
    longest_unbeaten > 1 &&
      t("review.results.unbeaten", { count: longest_unbeaten }),
  ].filter((fact): fact is string => Boolean(fact));

  return {
    key: "results",
    ink: COLORS.ink,
    text: [title, ...bars.map((bar) => `${bar.value} ${bar.label}`), ...facts],
    paint(stage) {
      const { ctx, height } = stage;
      stage.fill(COLORS.chalk);
      const end = stage.text(title, MARGIN, 420, {
        size: 78,
        weight: 900,
        stretch: "expanded",
        color: COLORS.ink,
      });
      const floor = height - 660;
      const room = floor - end - 260;
      const column = (WIDTH - 48) / 3;
      bars.forEach((bar, index) => {
        const x = MARGIN + index * (column + 24);
        const grown = stage.at(0.3 + index * 0.16, 1.1);
        const tall = Math.max(12, (bar.value / highest) * room) * grown;
        ctx.fillStyle = bar.color;
        ctx.beginPath();
        ctx.roundRect(x, floor - tall, column, tall, [36, 36, 0, 0]);
        ctx.fill();
        stage.line(
          String(stage.count(bar.value, 0.3 + index * 0.16)),
          x + column / 2,
          floor - tall - 28,
          {
            size: 190,
            weight: 900,
            stretch: "extra-condensed",
            color: COLORS.ink,
            align: "center",
          },
          0.3,
        );
        stage.line(
          bar.label,
          x + column / 2,
          floor + 64,
          { size: 46, weight: 700, color: COLORS.ink, align: "center" },
          0.5 + index * 0.16,
        );
      });
      // One mark per night, in order; the gold ones ended in first place.
      const slot = WIDTH / Math.max(nights.length, 12);
      // Too few peladas make a stray dot instead of a season.
      (nights.length > 3 ? nights : []).forEach((night, index) => {
        const shown = stage.at(1 + index * 0.025, 0.4);
        if (shown <= 0) return;
        const first = night.position === 1;
        const tall = (first ? 104 : 44) * shown;
        ctx.fillStyle = first ? COLORS.gold : "#d6d0bf";
        ctx.beginPath();
        ctx.roundRect(
          MARGIN + index * slot,
          floor + 240 - tall,
          slot * 0.7,
          tall,
          slot * 0.2,
        );
        ctx.fill();
      });
      facts.forEach((fact, index) =>
        stage.line(
          fact,
          MARGIN,
          floor + 326 + index * 68,
          stage.fit(fact, { size: 52, weight: 800, color: COLORS.ink }, WIDTH),
          1.4 + index * 0.16,
        ),
      );
    },
  };
};

export const rivalsSlide: SlideFactory = ({ review, t }) => {
  const { lucky_teammate: lucky, nemesis } = review;
  if (!lucky || !nemesis) return null;
  const halves = [
    {
      title: t("review.rivals.lucky"),
      name: lucky.name,
      figure: lucky.count,
      detail: t("review.rivals.wins", {
        count: lucky.count,
        matches: lucky.matches,
      }),
    },
    {
      title: t("review.rivals.nemesis"),
      name: nemesis.name,
      figure: nemesis.count,
      detail: t("review.rivals.losses", {
        count: nemesis.count,
        matches: nemesis.matches,
      }),
    },
  ];

  return {
    key: "rivals",
    ink: COLORS.white,
    text: halves.flatMap((half) => [half.title, half.name, half.detail]),
    paint(stage) {
      const { ctx, height } = stage;
      stage.fill(COLORS.green);
      const cut = height * 0.52;
      const slide = (1 - stage.at(0.2, 0.8)) * STAGE_WIDTH;
      ctx.fillStyle = COLORS.terracotta;
      ctx.beginPath();
      ctx.moveTo(slide, cut + 70);
      ctx.lineTo(slide + STAGE_WIDTH, cut - 70);
      ctx.lineTo(slide + STAGE_WIDTH, height);
      ctx.lineTo(slide, height);
      ctx.closePath();
      ctx.fill();
      halves.forEach((half, index) => {
        const top = index ? cut + 190 : 420;
        const delay = 0.3 + index * 0.5;
        const end = stage.text(
          half.title,
          MARGIN,
          top,
          { size: 54, weight: 800, color: COLORS.white },
          delay,
        );
        const named = stage.text(
          half.name,
          MARGIN,
          end + 126,
          {
            size: 116,
            weight: 900,
            stretch: "expanded",
            color: index ? COLORS.white : "#ffd363",
            leading: 1,
          },
          delay + 0.12,
        );
        stage.line(
          half.detail,
          MARGIN,
          named + 92,
          stage.fit(
            half.detail,
            { size: 54, weight: 700, color: COLORS.white },
            WIDTH,
          ),
          delay + 0.3,
        );
      });
    },
  };
};
