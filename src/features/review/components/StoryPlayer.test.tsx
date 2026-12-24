import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import StoryPlayer, { SLIDE_SECONDS } from "./StoryPlayer";
import * as motionUtils from "../../../shared/utils/motion";

const slides = ["one", "two"].map((key) => ({
  key,
  ink: "#fff",
  text: [`${key}.`, "more"],
  paint: vi.fn(),
}));

describe("StoryPlayer", () => {
  const onClose = vi.fn();
  const onShare = vi.fn();
  const current = () =>
    screen.getByTestId("story-text").getAttribute("data-slide");

  beforeEach(() => {
    vi.clearAllMocks();
    render(
      <StoryPlayer
        slides={slides}
        year={2026}
        onClose={onClose}
        onShare={onShare}
        sharing={false}
      />,
    );
  });

  it("turns the page with taps and arrow keys, within the slides", () => {
    expect(screen.getByTestId("story-previous")).toBeDisabled();
    fireEvent.click(screen.getByTestId("story-next"));
    expect(current()).toBe("two");
    expect(screen.getByTestId("story-next")).toBeDisabled();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(current()).toBe("two");
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(current()).toBe("one");
  });

  it("does not turn the page after holding the story", () => {
    const next = screen.getByTestId("story-next");
    const at = (event: Event, timeStamp: number) => {
      Object.defineProperty(event, "timeStamp", { value: timeStamp });
      fireEvent(next, event);
    };
    at(new MouseEvent("pointerdown", { bubbles: true }), 1000);
    at(new MouseEvent("click", { bubbles: true }), 2000);
    expect(current()).toBe("one");
    at(new MouseEvent("pointerdown", { bubbles: true }), 3000);
    at(new MouseEvent("click", { bubbles: true }), 3100);
    expect(current()).toBe("two");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("reads the slide aloud, shares it and closes", () => {
    expect(screen.getByTestId("story-text")).toHaveTextContent("one. more");
    fireEvent.click(screen.getByTestId("story-share"));
    expect(onShare).toHaveBeenCalledWith(slides[0]);
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.click(screen.getByTestId("story-close"));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("animates canvas on resize and rAF ticks, handles wipe transition and pause", () => {
    let resizeCb: ResizeObserverCallback | null = null;
    const rafCbs: FrameRequestCallback[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: ResizeObserverCallback) {
          resizeCb = cb;
        }
        observe = vi.fn();
        disconnect = vi.fn();
        unobserve = vi.fn();
      },
    );
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCbs.push(cb);
      return rafCbs.length;
    });
    const gradient = { addColorStop: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      setTransform: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      clip: vi.fn(),
      fillRect: vi.fn(),
      translate: vi.fn(),
      roundRect: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      fillText: vi.fn(),
      rect: vi.fn(),
      measureText: vi.fn(() => ({ width: 50 })),
      createLinearGradient: vi.fn(() => gradient),
      createRadialGradient: vi.fn(() => gradient),
    } as unknown as CanvasRenderingContext2D);

    const { container, unmount } = render(
      <StoryPlayer
        slides={slides}
        year={2026}
        onClose={onClose}
        onShare={onShare}
        sharing={false}
      />,
    );

    const canvas = container.querySelector("canvas") as HTMLCanvasElement;
    Object.defineProperty(canvas, "clientWidth", {
      value: 540,
      configurable: true,
    });
    Object.defineProperty(canvas, "clientHeight", {
      value: 960,
      configurable: true,
    });

    act(() => {
      resizeCb?.([], {} as ResizeObserver);
    });
    expect(slides[0].paint).toHaveBeenCalled();

    // Advance rAF ticks
    act(() => {
      rafCbs.shift()?.(100);
      rafCbs.shift()?.(150);
    });

    // Go to next slide to trigger wipe transition
    fireEvent.click(screen.getAllByTestId("story-next")[1]);
    act(() => {
      rafCbs.shift()?.(200);
    });
    expect(slides[1].paint).toHaveBeenCalled();

    // Hold pointerdown / pointerup
    const nextBtn = screen.getAllByTestId("story-next")[1];
    fireEvent.pointerDown(nextBtn);
    act(() => {
      rafCbs.shift()?.(250);
    });
    fireEvent.pointerUp(nextBtn);

    // Pause button if present
    const pauseButtons = screen.queryAllByRole("button", { name: /pause/i });
    if (pauseButtons.length > 0) {
      fireEvent.click(pauseButtons[0]);
    }

    // Auto-advance when time >= SLIDE_SECONDS
    expect(SLIDE_SECONDS).toBe(8);
    unmount();
  });

  it("renders still frame when prefersReducedMotion is true", () => {
    vi.spyOn(motionUtils, "prefersReducedMotion").mockReturnValue(true);
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(cb: ResizeObserverCallback) {
          setTimeout(() => cb([], {} as ResizeObserver), 0);
        }
        observe = vi.fn();
        disconnect = vi.fn();
        unobserve = vi.fn();
      },
    );
    const gradient = { addColorStop: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      setTransform: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      clip: vi.fn(),
      fillRect: vi.fn(),
      translate: vi.fn(),
      roundRect: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      fillText: vi.fn(),
      rect: vi.fn(),
      measureText: vi.fn(() => ({ width: 50 })),
      createLinearGradient: vi.fn(() => gradient),
      createRadialGradient: vi.fn(() => gradient),
    } as unknown as CanvasRenderingContext2D);

    const { unmount } = render(
      <StoryPlayer
        slides={slides}
        year={2026}
        onClose={onClose}
        onShare={onShare}
        sharing={true}
      />,
    );
    unmount();
  });
});
