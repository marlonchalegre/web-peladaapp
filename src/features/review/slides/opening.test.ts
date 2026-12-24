import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TFunction } from "i18next";
import { Stage, drawBall } from "../../../shared/share/stage";
import { fullReview } from "../reviewFixture";
import { coverSlide, gamesSlide } from "./opening";
import type { SlideContext } from "./types";

vi.mock("../../../shared/share/playerCard", () => ({
  drawPitchGround: vi.fn(),
}));
vi.mock("../../../shared/share/stage", async (original) => ({
  ...(await original<typeof import("../../../shared/share/stage")>()),
  drawBall: vi.fn(),
}));

const context: SlideContext = {
  review: {
    ...fullReview,
    games: { ...fullReview.games, matches: 222 },
  },
  userId: "u1",
  name: "Ana Prado",
  initials: "AP",
  photo: null,
  photos: new Map(),
  locale: "pt-BR",
  t: ((key: string) => key) as unknown as TFunction,
};

/** Draws the finished slide with letters `em` times as wide as they are tall. */
const drawn = (slide: typeof coverSlide, height: number, em: number) => {
  const texts: { text: string; left: number; right: number }[] = [];
  const ctx = {
    font: "",
    save: vi.fn(),
    restore: vi.fn(),
    fillRect: vi.fn(),
    measureText(text: string) {
      const size = Number(/([\d.]+)px/.exec(this.font)?.[1]);
      return { width: text.length * size * em };
    },
    fillText(text: string, x: number) {
      texts.push({ text, left: x, right: x + this.measureText(text).width });
    },
  };
  slide(context)!.paint(
    new Stage(ctx as unknown as CanvasRenderingContext2D, height, Infinity),
  );
  return (text: string) => texts.find((item) => item.text === text)!;
};

const screens = [1920, 2030, 2340].flatMap((height) =>
  [0.45, 0.67, 0.8].map((em) => [height, em] as const),
);

describe("opening slides", () => {
  beforeEach(() => vi.mocked(drawBall).mockClear());

  it.each(screens)(
    "keeps the ball off the year on a stage %i tall with figures %f em wide",
    (height, em) => {
      const find = drawn(coverSlide, height, em);
      const [, x, , radius] = vi.mocked(drawBall).mock.calls[0];
      const year = String(fullReview.year);
      for (const half of [year.slice(0, 2), year.slice(2)])
        expect(find(half).right).toBeLessThan(x - radius);
    },
  );

  it.each(screens)(
    "starts the labels after the widest figure on a stage %i tall with figures %f em wide",
    (height, em) => {
      const find = drawn(gamesSlide, height, em);
      expect(find("222").right).toBeLessThan(find("review.games.matches").left);
    },
  );
});
