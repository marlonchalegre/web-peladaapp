import { describe, expect, it, vi } from "vitest";
import { Stage, bounce, wrapText } from "./stage";

const stageMeasuring = () => {
  const ctx = {
    font: "",
    measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
  };
  return new Stage(ctx as unknown as CanvasRenderingContext2D, 1920, Infinity);
};

describe("wrapText", () => {
  it("breaks between words and keeps a long word whole", () => {
    expect(wrapText("um dois tres", 7, (line) => line.length)).toEqual([
      "um dois",
      "tres",
    ]);
    expect(wrapText("inconstitucional", 5, (line) => line.length)).toEqual([
      "inconstitucional",
    ]);
  });
});

describe("bounce", () => {
  it("starts up and rests on the ground", () => {
    expect(bounce(0)).toBeCloseTo(0);
    expect(bounce(1)).toBeCloseTo(1);
  });
});

describe("Stage", () => {
  it("shortens only the text that does not fit", () => {
    const type = { size: 40, weight: 700 };
    expect(stageMeasuring().shorten("Quarta", type, 60)).toBe("Quarta");
    expect(stageMeasuring().shorten("Quarta Nobre", type, 80)).toBe("Quarta…");
  });

  it("is finished when the time is infinite", () => {
    const stage = stageMeasuring();
    expect(stage.at(5, 3)).toBe(1);
    expect(stage.count(78, 1)).toBe(78);
  });
});
