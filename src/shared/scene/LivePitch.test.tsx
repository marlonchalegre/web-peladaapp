import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import LivePitch from "./LivePitch";
import * as motionUtils from "../utils/motion";
import * as matchSim from "./matchSim";

describe("LivePitch", () => {
  let resizeCallback: ResizeObserverCallback | null = null;
  let intersectionCallback: IntersectionObserverCallback | null = null;
  let rafCallbacks: FrameRequestCallback[] = [];
  let rafId = 0;

  beforeEach(() => {
    rafCallbacks = [];
    rafId = 0;

    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: ResizeObserverCallback) {
          resizeCallback = cb;
        }
        observe = vi.fn();
        disconnect = vi.fn();
        unobserve = vi.fn();
      },
    );

    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: IntersectionObserverCallback) {
          intersectionCallback = cb;
        }
        observe = vi.fn();
        disconnect = vi.fn();
        unobserve = vi.fn();
      },
    );

    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallbacks.push(cb);
      rafId += 1;
      return rafId;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const gradient = { addColorStop: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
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
    } as unknown as CanvasRenderingContext2D);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders canvas, pause button, handles resize, pointermove, raf ticks, and score updates", () => {
    const onScore = vi.fn();
    vi.spyOn(motionUtils, "prefersReducedMotion").mockReturnValue(false);

    const { container, unmount } = render(
      <LivePitch onScore={onScore} seed={12} far={0.46} farTall={0.35} />,
    );

    const canvas = container.querySelector("canvas") as HTMLCanvasElement;
    expect(canvas).toBeInTheDocument();
    Object.defineProperty(canvas, "clientWidth", {
      value: 800,
      configurable: true,
    });
    Object.defineProperty(canvas, "clientHeight", {
      value: 600,
      configurable: true,
    });

    // Trigger resize (landscape)
    act(() => {
      resizeCallback?.([], {} as ResizeObserver);
    });
    expect(canvas.width).toBeGreaterThan(0);

    // Trigger resize (tall)
    Object.defineProperty(canvas, "clientWidth", {
      value: 400,
      configurable: true,
    });
    Object.defineProperty(canvas, "clientHeight", {
      value: 800,
      configurable: true,
    });
    act(() => {
      resizeCallback?.([], {} as ResizeObserver);
    });

    // Pointer move sway
    fireEvent(
      window,
      new PointerEvent("pointermove", { pointerType: "mouse", clientX: 600 }),
    );
    fireEvent(
      window,
      new PointerEvent("pointermove", { pointerType: "touch", clientX: 200 }),
    );

    // Run rAF ticks
    const stepSpy = vi
      .spyOn(matchSim, "stepMatch")
      .mockImplementation((sim) => {
        sim.score.home = 1;
      });

    act(() => {
      const cb1 = rafCallbacks.shift();
      cb1?.(100);
      const cb2 = rafCallbacks.shift();
      cb2?.(116);
    });
    expect(onScore).toHaveBeenCalledWith({ home: 1, away: 0 });
    stepSpy.mockRestore();

    // Pause and resume
    const pauseBtn = screen.getByRole("button", { name: "scene.pause" });
    fireEvent.click(pauseBtn);
    expect(
      screen.getByRole("button", { name: "scene.play" }),
    ).toBeInTheDocument();

    // Tick while paused should skip stepping
    act(() => {
      const cb3 = rafCallbacks.shift();
      cb3?.(132);
    });

    // IntersectionObserver offscreen
    act(() => {
      intersectionCallback?.(
        [{ isIntersecting: false } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    unmount();
  });

  it("renders static scene without pause button when prefersReducedMotion is true", () => {
    vi.spyOn(motionUtils, "prefersReducedMotion").mockReturnValue(true);
    render(<LivePitch seed={5} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
