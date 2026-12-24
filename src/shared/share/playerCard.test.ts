import { describe, expect, it, vi } from "vitest";
import {
  drawPlayerCard,
  drawPitchGround,
  drawCardStory,
  CARD_WIDTH,
  CARD_HEIGHT,
} from "./playerCard";

function createMockCtx() {
  const gradient = { addColorStop: vi.fn() };
  return {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    clip: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    roundRect: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    drawImage: vi.fn(),
    createRadialGradient: vi.fn(() => gradient),
    measureText: vi.fn((text: string) => ({ width: text.length * 18 })),
    font: "",
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineJoin: "miter" as CanvasLineJoin,
    shadowColor: "",
    shadowBlur: 0,
    shadowOffsetY: 0,
    textAlign: "left" as CanvasTextAlign,
    textBaseline: "alphabetic" as CanvasTextBaseline,
  } as unknown as CanvasRenderingContext2D;
}

describe("playerCard drawing", () => {
  const cardData = {
    name: "MARLON CHALEGRE",
    subtitle: "Striker",
    initials: "MC",
    photo: null,
    rating: { key: "rating", label: "OVR", value: 92 },
    stats: [
      { key: "goals", label: "GOL", value: 18 },
      { key: "assists", label: "AST", value: 9 },
      { key: "matches", label: "JOG", value: 24 },
    ],
  };

  it("drawPlayerCard renders foil, rating, avatar, name, subtitle, and stats", () => {
    const ctx = createMockCtx();
    drawPlayerCard(ctx, cardData);
    expect(ctx.createRadialGradient).toHaveBeenCalled();
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, CARD_WIDTH, CARD_HEIGHT);
    expect(ctx.fillText).toHaveBeenCalledWith("92", 72, 300);
    expect(ctx.fillText).toHaveBeenCalledWith(
      "minhapelada.app",
      CARD_WIDTH / 2,
      958,
    );
  });

  it("drawPitchGround renders mowed stripes, centre circle, and floodlight glow", () => {
    const ctx = createMockCtx();
    drawPitchGround(ctx, 1920);
    expect(ctx.ellipse).toHaveBeenCalled();
    expect(ctx.createRadialGradient).toHaveBeenCalled();
  });

  it("drawCardStory draws ground, signature, shadow, and player card", () => {
    const ctx = createMockCtx();
    drawCardStory(ctx, 1920, cardData);
    expect(ctx.translate).toHaveBeenCalled();
    expect(ctx.scale).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalledWith(
      "MARLON CHALEGRE",
      expect.any(Number),
      582,
    );
  });
});
