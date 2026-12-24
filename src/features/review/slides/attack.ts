import { drawAvatar } from "../../../shared/share/loadAvatar";
import {
  MARGIN,
  STAGE_WIDTH,
  bounce,
  drawBall,
} from "../../../shared/share/stage";
import { firstName, initialsOf, longDate, pileOfBalls } from "./format";
import { COLORS, type SlideFactory } from "./types";

const PILE_HEIGHT = 470;

/** Goals or assists, whichever the player had more of, one ball for each. */
export const attackSlide: SlideFactory = ({ review, t }) => {
  const { goals, assists, goals_rank, assists_rank, decisive_wins } =
    review.scoring;
  if (goals + assists === 0) return null;
  const scorer = goals >= assists;
  const lead = scorer
    ? { kind: "goals", count: goals, rank: goals_rank }
    : { kind: "assists", count: assists, rank: assists_rank };
  const other = scorer
    ? { kind: "assists", count: assists }
    : { kind: "goals", count: goals };
  const title = t(`review.attack.title_${lead.kind}`);
  const unit = t(`review.attack.${lead.kind}`, { count: lead.count });
  const facts = [
    other.count > 0 &&
      t("review.attack.other", {
        value: other.count,
        unit: t(`review.attack.${other.kind}`, { count: other.count }),
      }),
    // Only a place worth telling: the upper half of the group.
    lead.rank &&
      review.group.players > 1 &&
      lead.rank <= review.group.players / 2 &&
      t("review.attack.rank", {
        rank: lead.rank,
        players: review.group.players,
      }),
    decisive_wins > 0 && t("review.attack.decisive", { count: decisive_wins }),
  ].filter((fact): fact is string => Boolean(fact));
  const pile = pileOfBalls(lead.count, STAGE_WIDTH, PILE_HEIGHT);

  return {
    key: "attack",
    ink: COLORS.white,
    text: [title, `${lead.count} ${unit}`, ...facts],
    paint(stage) {
      const { ctx, height } = stage;
      stage.fill(COLORS.orange);
      const step = Math.min(0.09, 1.8 / pile.length);
      pile.forEach(({ x, y, radius }, index) => {
        const fall = bounce(stage.linear(0.3 + index * step, 0.95));
        if (fall <= 0) return;
        const rest = height - PILE_HEIGHT + y;
        drawBall(ctx, x, -radius + (rest + radius) * fall, radius, index * 2.4);
      });
      const end = stage.text(title, MARGIN, 420, {
        size: 78,
        weight: 900,
        stretch: "expanded",
        color: COLORS.white,
      });
      const figure = Math.min(560, height - end - 1080);
      const base = end + 60 + figure * 0.72;
      const type = {
        size: figure,
        weight: 900,
        stretch: "extra-condensed",
        color: COLORS.white,
      } as const;
      const value = String(stage.count(lead.count, 0.3, 1.9));
      stage.line(value, MARGIN - 8, base, type, 0.2);
      stage.line(
        unit,
        MARGIN,
        base + 112,
        { size: 92, weight: 900, stretch: "expanded", color: COLORS.white },
        0.35,
      );
      let y = base + 206;
      facts.forEach((fact, index) => {
        y =
          stage.text(
            fact,
            MARGIN,
            y,
            { size: 48, weight: 700, color: COLORS.white, leading: 1.16 },
            1.3 + index * 0.2,
          ) + 68;
      });
    },
  };
};

export const nightSlide: SlideFactory = ({ review, locale, t }) => {
  const night = review.scoring.best_night;
  if (!night) return null;
  const title = t("review.night.title");
  const date = longDate(night.scheduled_at, locale);
  const tallies = [
    {
      value: night.goals,
      label: t("review.attack.goals", { count: night.goals }),
    },
    {
      value: night.assists,
      label: t("review.attack.assists", { count: night.assists }),
    },
  ].filter((tally) => tally.value > 0);

  return {
    key: "night",
    ink: COLORS.white,
    text: [
      title,
      date,
      ...tallies.map((tally) => `${tally.value} ${tally.label}`),
    ],
    paint(stage) {
      const { ctx, height } = stage;
      stage.fill("#071a2c");
      // The floodlights come on one after the other.
      [
        { x: 70, delay: 0.1, reach: 860 },
        { x: STAGE_WIDTH - 70, delay: 0.45, reach: 220 },
      ].forEach(({ x, delay, reach }) => {
        const on = stage.at(delay, 0.4);
        if (on <= 0) return;
        const beam = ctx.createLinearGradient(x, 300, reach, height);
        beam.addColorStop(0, `rgba(214,236,255,${0.5 * on})`);
        beam.addColorStop(1, "rgba(214,236,255,0)");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(x - 40, 300);
        ctx.lineTo(x + 40, 300);
        ctx.lineTo(reach + 480, height);
        ctx.lineTo(reach - 480, height);
        ctx.closePath();
        ctx.fill();
      });
      ctx.fillStyle = "#1a5c38";
      ctx.beginPath();
      ctx.ellipse(STAGE_WIDTH / 2, height + 180, 980, 430, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(STAGE_WIDTH / 2, height - 60, 330, 92, 0, 0, Math.PI * 2);
      ctx.stroke();

      const end = stage.text(
        title,
        MARGIN,
        420,
        { size: 78, weight: 900, stretch: "expanded", color: COLORS.white },
        0.3,
      );
      const dateType = stage.fit(
        date,
        { size: 132, weight: 900, stretch: "expanded", color: "#ffd363" },
        STAGE_WIDTH - MARGIN * 2,
      );
      stage.line(date, MARGIN, end + 150, dateType, 0.6);
      const top = end + 240;
      const size = Math.min(640, (height - top - 410) * 0.85);
      const column = (STAGE_WIDTH - MARGIN * 2) / tallies.length;
      tallies.forEach((tally, index) => {
        const x = MARGIN + column * index;
        const delay = 0.95 + index * 0.25;
        stage.line(
          String(stage.count(tally.value, delay, 0.8)),
          x - 6,
          top + size * 0.72,
          {
            size,
            weight: 900,
            stretch: "extra-condensed",
            color: COLORS.white,
          },
          delay,
        );
        stage.line(
          tally.label,
          x,
          top + size * 0.72 + 84,
          stage.fit(
            tally.label,
            { size: 62, weight: 800, color: COLORS.white },
            column - 24,
          ),
          delay + 0.1,
        );
      });
      drawBall(
        ctx,
        STAGE_WIDTH / 2,
        height - 60 - 78,
        78,
        stage.at(0.4, 2) * 4,
      );
    },
  };
};

export const partnerSlide: SlideFactory = ({
  review,
  name,
  initials,
  photo,
  photos,
  t,
}) => {
  const { partner } = review;
  if (!partner || partner.goals < 2) return null;
  const mate = firstName(partner.name);
  const title = t("review.partner.title");
  const line = t("review.partner.goals", { count: partner.goals });
  const details = [
    partner.received > 0 &&
      t("review.partner.received", { count: partner.received, name: mate }),
    partner.given > 0 &&
      t("review.partner.given", { count: partner.given, name: mate }),
  ].filter((detail): detail is string => Boolean(detail));

  return {
    key: "partner",
    ink: COLORS.white,
    text: [title, partner.name, line, ...details],
    paint(stage) {
      const { ctx, height } = stage;
      stage.fill(COLORS.blue);
      const end = stage.text(title, MARGIN, 420, {
        size: 78,
        weight: 900,
        stretch: "expanded",
        color: COLORS.white,
      });
      const radius = 196;
      const y = Math.max(end + 490, height * 0.44);
      const sides = [
        { x: MARGIN + radius, photo, initials, label: firstName(name) },
        {
          x: STAGE_WIDTH - MARGIN - radius,
          photo: photos.get(partner.user_id) ?? null,
          initials: initialsOf(partner.name),
          label: mate,
        },
      ];
      // The pass goes back and forth between the two.
      const loop = stage.loop(2.6);
      const there = loop < 0.5 ? loop * 2 : 2 - loop * 2;
      const [from, to] = [sides[0].x, sides[1].x];
      ctx.save();
      ctx.setLineDash([4, 26]);
      ctx.lineCap = "round";
      ctx.lineWidth = 9;
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      for (let step = 0; step <= 40 * stage.at(0.5, 0.8); step += 1) {
        const part = step / 40;
        ctx.lineTo(
          from + (to - from) * part,
          y - radius * 0.4 - Math.sin(part * Math.PI) * 300,
        );
      }
      ctx.stroke();
      ctx.restore();
      sides.forEach((side, index) => {
        const shown = stage.at(0.2 + index * 0.18, 0.6);
        if (shown <= 0) return;
        drawAvatar(
          ctx,
          side.photo,
          side.initials,
          { x: side.x, y, radius: radius * shown },
          index
            ? { background: COLORS.gold, text: COLORS.ink }
            : { background: COLORS.white, text: COLORS.blue },
        );
        stage.line(
          side.label,
          side.x,
          y + radius + 84,
          stage.fit(
            side.label,
            { size: 62, weight: 800, color: COLORS.white, align: "center" },
            radius * 2 + 40,
          ),
          0.5 + index * 0.18,
        );
      });
      if (stage.time > 1.2)
        drawBall(
          ctx,
          from + (to - from) * there,
          y - radius * 0.4 - Math.sin(there * Math.PI) * 300,
          52,
          there * 9,
        );
      const base = Math.min(height - 400, y + radius + 380);
      stage.line(
        line,
        MARGIN,
        base,
        stage.fit(
          line,
          { size: 104, weight: 900, stretch: "expanded", color: "#ffd363" },
          STAGE_WIDTH - MARGIN * 2,
        ),
        0.9,
      );
      details.forEach((detail, index) =>
        stage.line(
          detail,
          MARGIN,
          base + 88 + index * 66,
          stage.fit(
            detail,
            { size: 50, weight: 700, color: COLORS.white },
            STAGE_WIDTH - MARGIN * 2,
          ),
          1.1 + index * 0.15,
        ),
      );
    },
  };
};
