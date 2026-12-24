import { describe, expect, it, vi } from "vitest";
import { MatchRenderer } from "./matchRenderer";
import { createMatch, stepMatch } from "./matchSim";

function createMockContext(): CanvasRenderingContext2D {
  const gradient = { addColorStop: vi.fn() };
  return {
    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    clip: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    setTransform: vi.fn(),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineJoin: "miter",
    lineCap: "butt",
    globalCompositeOperation: "source-over",
  } as unknown as CanvasRenderingContext2D;
}

const COLORS = {
  home: "#00ff00",
  away: "#0000ff",
  ball: "#ffaa00",
  grass: "#1b6b3e",
};

describe("MatchRenderer", () => {
  it("draws wide landscape view with players, goals, towers, and ball", () => {
    const ctx = createMockContext();
    const renderer = new MatchRenderer(ctx, COLORS);
    const sim = createMatch(42);
    stepMatch(sim, 0.5);

    renderer.draw(sim, {
      width: 1200,
      height: 800,
      far: 0.45,
      near: 1.04,
      sway: 0.3,
    });

    expect(ctx.createLinearGradient).toHaveBeenCalled();
    expect(ctx.createRadialGradient).toHaveBeenCalled();
    expect(ctx.fillRect).toHaveBeenCalled();
    expect(ctx.arc).toHaveBeenCalled();
    expect(ctx.ellipse).toHaveBeenCalled();
  });

  it("draws tall portrait view and ball flight trail", () => {
    const ctx = createMockContext();
    const renderer = new MatchRenderer(ctx, COLORS);
    const sim = createMatch(7);
    sim.flight = {
      from: { u: -5, v: 0, h: 0 },
      to: { u: 5, v: 2, h: 0 },
      elapsed: 0.2,
      duration: 0.6,
      arc: 2.5,
      receiver: 1,
      scorer: 0,
    };

    for (let i = 0; i < 20; i++) {
      sim.time += 0.03;
      sim.ball.u += 0.2;
      sim.ball.v += 0.05;
      sim.ball.h = 1.2;
      renderer.draw(sim, {
        width: 400,
        height: 900,
        far: 0.35,
        near: 1.0,
        sway: -0.5,
      });
    }

    expect(ctx.stroke).toHaveBeenCalled();
  });

  it("draws goal wash and confetti paper during celebration and advances paper physics", () => {
    const ctx = createMockContext();
    const renderer = new MatchRenderer(ctx, COLORS);
    const sim = createMatch(99);

    sim.celebration = { side: "home", scorer: 0, elapsed: 0.1 };
    sim.time = 1.0;
    renderer.draw(sim, {
      width: 1000,
      height: 600,
      far: 0.46,
      near: 1.04,
      sway: 0,
    });

    // Advance time to trigger paper physics and away celebration branch
    sim.time = 1.04;
    sim.celebration = { side: "away", scorer: 5, elapsed: 0.5 };
    renderer.draw(sim, {
      width: 1000,
      height: 600,
      far: 0.46,
      near: 1.04,
      sway: 0,
    });

    // End celebration and let paper fall
    sim.celebration = null;
    sim.time = 1.08;
    renderer.draw(sim, {
      width: 1000,
      height: 600,
      far: 0.46,
      near: 1.04,
      sway: 0,
    });

    expect(ctx.translate).toHaveBeenCalled();
    expect(ctx.rotate).toHaveBeenCalled();
  });
});
