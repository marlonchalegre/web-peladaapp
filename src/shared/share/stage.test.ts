import { describe, expect, it, vi, afterEach } from "vitest";
import {
  STAGE_WIDTH,
  Stage,
  bounce,
  drawBall,
  drawSignature,
  easeOut,
  fontOf,
  loadStageFonts,
  wrapText,
} from "./stage";

function createMockCtx() {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    fillText: vi.fn(),
    fillRect: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 20 })),
    translate: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    rotate: vi.fn(),
    lineTo: vi.fn(),
    moveTo: vi.fn(),
    closePath: vi.fn(),
    stroke: vi.fn(),
    roundRect: vi.fn(),
    font: "",
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    textAlign: "left" as CanvasTextAlign,
    textBaseline: "alphabetic" as CanvasTextBaseline,
  } as unknown as CanvasRenderingContext2D;
}

describe("stage utilities", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("loadStageFonts calls document.fonts.load and handles errors", async () => {
    const load = vi.fn(async () => []);
    const add = vi.fn();
    vi.stubGlobal(
      "FontFace",
      class {
        constructor(readonly family: string) {}
        load = async () => this;
      },
    );
    Object.defineProperty(document, "fonts", {
      value: { load, add },
      configurable: true,
    });
    await loadStageFonts();
    expect(load).toHaveBeenCalledTimes(3);
    expect(add.mock.calls.map(([face]) => face.family)).toEqual([
      "Archivo Story Condensed",
      "Archivo Story Expanded",
    ]);

    Object.defineProperty(document, "fonts", {
      value: {
        load: vi.fn(async () => {
          throw new Error("fail");
        }),
      },
      configurable: true,
    });
    await expect(loadStageFonts()).resolves.toBeUndefined();
  });

  it("easeOut and bounce compute expected easing values", () => {
    expect(easeOut(-1)).toBe(0);
    expect(easeOut(0.5)).toBeCloseTo(1 - 0.5 ** 4);
    expect(easeOut(2)).toBe(1);

    expect(bounce(0)).toBe(0);
    expect(bounce(0.25)).toBeCloseTo(0.25);
    expect(bounce(0.65)).toBeCloseTo(0.84);
    expect(bounce(0.9)).toBeCloseTo(0.96);
    expect(bounce(1)).toBe(1);
  });

  it("wrapText splits text into lines within maxWidth", () => {
    const lines = wrapText("hello world this is a test", 10, (s) => s.length);
    expect(lines).toEqual(["hello", "world this", "is a test"]);
    expect(wrapText("   ", 10, (s) => s.length)).toEqual([]);
  });

  it("Stage methods measure, fit, shorten, animate lines, text, count, loop, linear, fill", () => {
    const ctx = createMockCtx();
    const stage = new Stage(ctx, 1920, 0.35);

    expect(stage.at(0, 0.7)).toBeGreaterThan(0);
    expect(stage.at(1, 0.7)).toBe(0);
    expect(stage.linear(0, 0.7)).toBeCloseTo(0.5);
    expect(stage.loop(1)).toBeCloseTo(0.35);

    const infiniteStage = new Stage(ctx, 1920, Infinity);
    expect(infiniteStage.loop(2)).toBe(0.25);

    expect(stage.fit("hi", { size: 40 }, 100)).toEqual({ size: 40 });
    expect(stage.fit("very long text", { size: 40 }, 100).size).toBeLessThan(
      40,
    );

    expect(stage.shorten("hi", { size: 40 }, 100)).toBe("hi");
    expect(stage.shorten("very long text", { size: 40 }, 100)).toMatch(/…$/);

    // line with delay > time should not draw
    stage.line("hidden", 10, 20, { size: 40 }, 1.0);
    expect(ctx.fillText).not.toHaveBeenCalled();

    // line with shown < 1 clips
    stage.line("partial", 10, 20, { size: 40 }, 0);
    expect(ctx.clip).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalled();

    // infinite stage draws full line without clip
    infiniteStage.line("full", 10, 20, { size: 40 }, 0);
    const lastY = infiniteStage.text("one two three four", 10, 100, {
      size: 40,
      maxWidth: 100,
    });
    expect(lastY).toBeGreaterThan(100);
    expect(infiniteStage.count(100)).toBe(100);

    infiniteStage.fill("#000000");
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, STAGE_WIDTH, 1920);
  });

  it("drawBall and drawSignature render onto canvas", () => {
    const ctx = createMockCtx();
    drawBall(ctx, 100, 100, 30, 0.5);
    expect(ctx.arc).toHaveBeenCalled();
    expect(ctx.fill).toHaveBeenCalled();

    const stage = new Stage(ctx, 1920, Infinity);
    drawSignature(stage, 300, "#ffffff", "2026");
    expect(ctx.roundRect).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalledWith(
      "minhapelada.app",
      expect.any(Number),
      300,
    );
    expect(ctx.fillText).toHaveBeenCalledWith("2026", expect.any(Number), 300);
  });
});

describe("fontOf", () => {
  it.each([
    ["extra-condensed", "Archivo Story Condensed"],
    ["expanded", "Archivo Story Expanded"],
  ] as const)(
    "asks for the file already drawn %s before the variable font",
    (stretch, family) => {
      expect(fontOf({ size: 40, weight: 900, stretch })).toBe(
        `900 ${stretch} 40px "${family}", Archivo, system-ui, sans-serif`,
      );
    },
  );
});
