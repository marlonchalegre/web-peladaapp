import { describe, expect, it } from "vitest";
import { reviewPath, reviewYearOn } from "./reviewSeason";

describe("reviewSeason", () => {
  it.each([
    [new Date(2026, 10, 30), null],
    [new Date(2026, 11, 1), 2026],
    [new Date(2027, 0, 31), 2026],
    [new Date(2027, 1, 1), null],
  ])("on %s offers %s", (date, year) => {
    expect(reviewYearOn(date)).toBe(year);
  });

  it("builds the path of a year", () => {
    expect(reviewPath(2026)).toBe("/year-review/2026");
  });
});
