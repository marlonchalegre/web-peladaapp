import {
  CARD_HEIGHT,
  CARD_WIDTH,
  drawPitchGround,
  drawPlayerCard,
  type CardData,
} from "../../../shared/share/playerCard";
import { MARGIN, STAGE_WIDTH } from "../../../shared/share/stage";
import { firstName, oneDecimal } from "./format";
import { COLORS, type SlideContext, type SlideFactory } from "./types";

const WIDTH = STAGE_WIDTH - MARGIN * 2;

/** The card of the season: same gold card of the profile, other numbers. */
export function seasonCard({
  review,
  name,
  initials,
  photo,
  locale,
  t,
}: SlideContext): CardData {
  const { goals, assists } = review.scoring;
  return {
    name,
    initials,
    photo,
    subtitle: t(`review.style.${review.style}.name`),
    rating: review.rating
      ? {
          key: "rating",
          value: oneDecimal(review.rating.average, locale),
          label: t("review.card.rating"),
        }
      : {
          key: "matches",
          value: review.games.matches,
          label: t("review.games.matches", { count: review.games.matches }),
        },
    stats: [
      {
        key: "peladas",
        value: review.games.peladas,
        label: t("review.games.peladas", { count: review.games.peladas }),
      },
      {
        key: "goals",
        value: goals,
        label: t("review.attack.goals", { count: goals }),
      },
      { key: "assists", value: assists, label: t("review.card.assists") },
    ],
  };
}

export const styleSlide: SlideFactory = (context) => {
  const { review, t } = context;
  const title = t("review.style.title");
  const style = t(`review.style.${review.style}.name`);
  const reason = t(`review.style.${review.style}.reason`);
  const card = seasonCard(context);

  return {
    key: "style",
    ink: COLORS.white,
    text: [title, style, reason],
    paint(stage) {
      const { ctx, height } = stage;
      drawPitchGround(ctx, height);
      stage.line(title, MARGIN, 410, {
        size: 60,
        weight: 800,
        color: COLORS.white,
      });
      stage.line(
        style,
        MARGIN,
        540,
        stage.fit(
          style,
          { size: 128, weight: 900, stretch: "expanded", color: "#ffd363" },
          WIDTH,
        ),
        1.1,
      );
      const end = stage.text(
        reason,
        MARGIN,
        626,
        { size: 48, weight: 600, color: COLORS.white, leading: 1.2 },
        1.35,
      );
      const scale = Math.min(1, (height - end - 330) / CARD_HEIGHT);
      // Spins a turn and a half and shows its face.
      const dealt = stage.at(0.1, 1.3);
      const angle = (1 - dealt) * Math.PI * 3;
      ctx.save();
      ctx.translate(
        STAGE_WIDTH / 2,
        end + 70 + (CARD_HEIGHT * scale) / 2 + (1 - dealt) * 700,
      );
      ctx.scale(Math.max(0.02, Math.abs(Math.cos(angle))) * scale, scale);
      ctx.translate(-CARD_WIDTH / 2, -CARD_HEIGHT / 2);
      drawPlayerCard(ctx, card);
      ctx.restore();
    },
  };
};

export const summarySlide: SlideFactory = ({
  review,
  name,
  locale,
  t,
}: SlideContext) => {
  const { games, scoring, results, rating, partner } = review;
  const title = t("review.summary.title", {
    name: firstName(name),
    year: review.year,
  });
  const style = t(`review.style.${review.style}.name`);
  const figures = [
    {
      value: games.peladas,
      label: t("review.games.peladas", { count: games.peladas }),
    },
    {
      value: scoring.goals,
      label: t("review.attack.goals", { count: scoring.goals }),
    },
    {
      value: scoring.assists,
      label: t("review.attack.assists", { count: scoring.assists }),
    },
    {
      value: results.wins,
      label: t("review.results.wins", { count: results.wins }),
    },
    {
      value: results.titles,
      label: t("review.summary.titles", { count: results.titles }),
    },
    rating && {
      value: oneDecimal(rating.average, locale),
      label: t("review.summary.rating"),
    },
  ].filter((figure) => figure !== null && figure.value !== 0) as {
    value: number | string;
    label: string;
  }[];
  const lines = [
    { label: t("review.summary.style"), value: style },
    partner &&
      partner.goals > 1 && {
        label: t("review.summary.partner"),
        value: partner.name,
      },
    { label: t("review.summary.group"), value: review.group.name },
  ].filter((line) => Boolean(line)) as { label: string; value: string }[];

  return {
    key: "summary",
    ink: COLORS.ink,
    text: [
      title,
      ...figures.map((figure) => `${figure.value} ${figure.label}`),
      ...lines.map((line) => `${line.label}: ${line.value}`),
    ],
    paint(stage) {
      const { ctx, height } = stage;
      stage.fill(COLORS.gold);
      ctx.strokeStyle = "rgba(255,255,255,0.32)";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(STAGE_WIDTH / 2, height / 2, 420, 0, Math.PI * 2);
      ctx.moveTo(0, height / 2);
      ctx.lineTo(STAGE_WIDTH, height / 2);
      ctx.stroke();
      const end = stage.text(title, MARGIN, 430, {
        size: 104,
        weight: 900,
        stretch: "expanded",
        color: COLORS.ink,
        leading: 1,
      });
      const listTop = height - 270 - (lines.length - 1) * 124;
      const rows = Math.ceil(figures.length / 2);
      const row = (listTop - 150 - end) / rows;
      const size = Math.min(290, row * 0.86);
      figures.forEach((figure, index) => {
        const x = MARGIN + (index % 2) * (WIDTH / 2);
        const y = end + 30 + row * (Math.floor(index / 2) + 1) - 74;
        const delay = 0.25 + index * 0.1;
        const value = String(figure.value);
        const type = {
          size,
          weight: 900,
          stretch: "extra-condensed",
          color: COLORS.ink,
        } as const;
        stage.line(value, x - 4, y, type, delay);
        // The tail of a decimal comma hangs where the label would start.
        const comma = value.indexOf(",") + 1;
        const indent = comma ? stage.measure(value.slice(0, comma), type) : 0;
        stage.line(
          figure.label,
          x + indent,
          y + 58,
          stage.fit(
            figure.label,
            { size: 48, weight: 700, color: COLORS.ink },
            WIDTH / 2 - 30 - indent,
          ),
          delay + 0.08,
        );
      });
      lines.forEach((line, index) => {
        const y = listTop + index * 124;
        const delay = 1 + index * 0.14;
        ctx.fillStyle = "rgba(23,24,26,0.28)";
        ctx.fillRect(MARGIN, y - 82, WIDTH * stage.at(delay), 4);
        stage.line(
          line.label,
          MARGIN,
          y,
          { size: 44, weight: 600, color: COLORS.ink },
          delay,
        );
        const width = WIDTH * 0.68;
        const fitted = stage.fit(
          line.value,
          { size: 56, weight: 800, color: COLORS.ink, align: "right" },
          width,
        );
        const type = { ...fitted, size: Math.max(42, fitted.size) };
        stage.line(
          stage.shorten(line.value, type, width),
          STAGE_WIDTH - MARGIN,
          y,
          type,
          delay + 0.08,
        );
      });
    },
  };
};
