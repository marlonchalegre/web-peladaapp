import { MARGIN, STAGE_WIDTH, drawBall } from "../../../shared/share/stage";
import { longDate, monthInitial, oneDecimal } from "./format";
import { COLORS, type SlideFactory } from "./types";

const WIDTH = STAGE_WIDTH - MARGIN * 2;

export const attendanceSlide: SlideFactory = ({ review, locale, t }) => {
  const { present, total, longest_streak, months } = review.attendance;
  if (total < 2) return null;
  const title = t("review.attendance.title");
  const unit = t("review.attendance.of", { total });
  const streak =
    longest_streak > 1
      ? t("review.attendance.streak", { count: longest_streak })
      : null;
  const busiest = Math.max(...months);

  return {
    key: "attendance",
    ink: COLORS.white,
    text: [title, `${present} ${unit}`, ...(streak ? [streak] : [])],
    paint(stage) {
      const { ctx, height } = stage;
      stage.fill(COLORS.green);
      const end = stage.text(title, MARGIN, 420, {
        size: 78,
        weight: 900,
        stretch: "expanded",
        color: COLORS.white,
      });
      const base = end + 370;
      const type = {
        size: 430,
        weight: 900,
        stretch: "extra-condensed",
        color: "#ffd363",
      } as const;
      const value = String(present);
      stage.line(
        String(stage.count(present, 0.2)),
        MARGIN - 6,
        base,
        type,
        0.2,
      );
      stage.text(
        unit,
        MARGIN + stage.measure(value, type) + 34,
        base - 96,
        {
          size: 66,
          weight: 800,
          color: COLORS.white,
          maxWidth: WIDTH - stage.measure(value, type) - 34,
        },
        0.45,
      );
      // A ball for every pelada, stacked over its month.
      const floor = height - 440;
      const slot = WIDTH / 12;
      const radius = Math.min(
        slot * 0.46,
        (floor - base - 90) / (Math.max(1, busiest) * 2),
      );
      months.forEach((count, month) => {
        const x = MARGIN + slot * (month + 0.5);
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        ctx.fillRect(x - slot * 0.36, floor + 8, slot * 0.72, 6);
        for (let ball = 0; ball < count; ball += 1) {
          const landed = stage.at(0.6 + month * 0.07 + ball * 0.05, 0.6);
          if (landed <= 0) continue;
          const y = floor - radius - ball * radius * 2;
          drawBall(ctx, x, y - (1 - landed) * 500, radius * 0.94, month + ball);
        }
        stage.line(monthInitial(month + 1, locale), x, floor + 66, {
          size: 42,
          weight: 700,
          color: COLORS.white,
          align: "center",
        });
      });
      if (streak)
        stage.line(
          streak,
          MARGIN,
          floor + 180,
          stage.fit(streak, { size: 58, weight: 800, color: "#ffd363" }, WIDTH),
          1.5,
        );
    },
  };
};

export const ratingSlide: SlideFactory = ({ review, locale, t }) => {
  const { rating } = review;
  if (!rating) return null;
  const average = oneDecimal(rating.average, locale);
  const title = t("review.rating.title");
  const facts = [
    t("review.rating.best", {
      score: oneDecimal(rating.best.score, locale),
      date: longDate(rating.best.scheduled_at, locale),
    }),
    rating.mvp_count > 0 && t("review.rating.mvp", { count: rating.mvp_count }),
  ].filter((fact): fact is string => Boolean(fact));
  const scores = rating.by_month.map((month) => month.score);
  const low = Math.min(...scores);
  const span = Math.max(1, Math.max(...scores) - low);

  return {
    key: "rating",
    ink: COLORS.white,
    text: [title, average, ...facts],
    paint(stage) {
      const { ctx, height } = stage;
      stage.fill(COLORS.ink);
      const end = stage.text(title, MARGIN, 420, {
        size: 78,
        weight: 900,
        stretch: "expanded",
        color: COLORS.white,
      });
      const base = end + 420;
      stage.line(
        oneDecimal(rating.average * stage.at(0.2, 1.3), locale),
        MARGIN - 6,
        base,
        {
          size: 500,
          weight: 900,
          stretch: "extra-condensed",
          color: COLORS.gold,
        },
        0.2,
      );

      const top = base + 150;
      const floor = height - 560;
      const points = rating.by_month.map((month, index) => ({
        month,
        x:
          rating.by_month.length > 1
            ? MARGIN +
              40 +
              (index * (WIDTH - 80)) / (rating.by_month.length - 1)
            : STAGE_WIDTH / 2,
        y: floor - ((month.score - low) / span) * (floor - top),
      }));
      const drawn = stage.at(0.7, 1.6);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, MARGIN + 40 + (WIDTH - 40) * drawn, height);
      ctx.clip();
      const area = ctx.createLinearGradient(0, top, 0, floor + 40);
      area.addColorStop(0, "rgba(242,161,0,0.4)");
      area.addColorStop(1, "rgba(242,161,0,0)");
      ctx.fillStyle = area;
      ctx.beginPath();
      ctx.moveTo(points[0].x, floor + 40);
      points.forEach(({ x, y }) => ctx.lineTo(x, y));
      ctx.lineTo(points[points.length - 1].x, floor + 40);
      ctx.fill();
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 13;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      points.forEach(({ x, y }) => ctx.lineTo(x, y));
      ctx.stroke();
      const peak = points.reduce((a, b) =>
        b.month.score > a.month.score ? b : a,
      );
      drawBall(ctx, peak.x, peak.y, 40);
      ctx.restore();
      points.forEach(({ x, month }) =>
        stage.line(monthInitial(month.month, locale), x, floor + 104, {
          size: 42,
          weight: 700,
          color: "#b0ab9e",
          align: "center",
        }),
      );
      facts.forEach((fact, index) =>
        stage.text(
          fact,
          MARGIN,
          floor + 220 + index * 72,
          { size: 54, weight: 800, color: COLORS.white },
          1.6 + index * 0.16,
        ),
      );
    },
  };
};
