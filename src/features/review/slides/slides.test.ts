import { describe, expect, it } from "vitest";
import type { TFunction } from "i18next";
import { fullReview } from "../reviewFixture";
import { pileOfBalls, playingTime } from "./format";
import { buildSlides } from ".";
import type { FullReview, SlideContext } from "./types";

const t = ((key: string, options?: Record<string, unknown>) =>
  options ? `${key} ${JSON.stringify(options)}` : key) as unknown as TFunction;

const slidesOf = (changes: Partial<FullReview> = {}) => {
  const context: SlideContext = {
    review: { ...fullReview, ...changes },
    name: "Ana Prado",
    initials: "AP",
    photo: null,
    partnerPhoto: null,
    locale: "pt-BR",
    t,
  };
  return buildSlides(context);
};
const textOf = (key: string, changes?: Partial<FullReview>) =>
  slidesOf(changes)
    .find((slide) => slide.key === key)
    ?.text.join("|");

describe("buildSlides", () => {
  it("tells every chapter of a full season, in order", () => {
    expect(slidesOf().map((slide) => slide.key)).toEqual([
      "cover",
      "games",
      "attack",
      "night",
      "partner",
      "results",
      "rivals",
      "attendance",
      "rating",
      "style",
      "summary",
    ]);
  });

  it("skips the chapters a short season cannot fill", () => {
    const keys = slidesOf({
      scoring: {
        ...fullReview.scoring,
        goals: 0,
        assists: 0,
        best_night: null,
      },
      partner: null,
      lucky_teammate: null,
      rating: null,
      attendance: { ...fullReview.attendance, total: 1 },
    }).map((slide) => slide.key);

    expect(keys).toEqual(["cover", "games", "results", "style", "summary"]);
  });

  it("leads with assists when they outnumber the goals", () => {
    expect(textOf("attack")).toContain("review.attack.title_goals");
    expect(
      textOf("attack", {
        scoring: { ...fullReview.scoring, goals: 2, assists: 9 },
      }),
    ).toContain("review.attack.title_assists");
  });

  it("only mentions a place in the upper half of the group", () => {
    expect(textOf("attack")).toContain("review.attack.rank");
    expect(
      textOf("attack", {
        scoring: { ...fullReview.scoring, goals_rank: 11 },
      }),
    ).not.toContain("review.attack.rank");
  });

  it("leaves empty figures out of the summary", () => {
    expect(
      textOf("summary", { results: { ...fullReview.results, titles: 0 } }),
    ).not.toContain("review.summary.titles");
  });
});

describe("pileOfBalls", () => {
  it.each([1, 7, 78, 400])("keeps %i balls inside the box", (count) => {
    const pile = pileOfBalls(count, 1080, 470);
    expect(pile).toHaveLength(count);
    for (const { x, y, radius } of pile) {
      expect(x - radius).toBeGreaterThanOrEqual(-0.01);
      expect(x + radius).toBeLessThanOrEqual(1080.01);
      expect(y - radius).toBeGreaterThanOrEqual(-0.01);
    }
  });

  it("is empty without balls", () => {
    expect(pileOfBalls(0, 1080, 470)).toEqual([]);
  });
});

describe("playingTime", () => {
  it("speaks in hours from two hours on", () => {
    expect(playingTime(119, t).value).toBe(119);
    expect(playingTime(150, t).value).toBe(2);
  });
});
