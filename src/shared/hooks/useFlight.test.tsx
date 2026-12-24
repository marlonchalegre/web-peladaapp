import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, act } from "@testing-library/react";
import { useRef } from "react";
import { useFlight } from "./useFlight";
import * as motionUtils from "../utils/motion";

function FlightTestHarness({
  moment,
  positions,
}: {
  moment: string;
  positions: Record<string, { left: number; top: number }>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useFlight(ref, moment);
  return (
    <div ref={ref} data-testid="container">
      {Object.entries(positions).map(([id, pos]) => (
        <div
          key={id}
          data-flight-id={id}
          ref={(el) => {
            if (el) {
              el.getBoundingClientRect = () =>
                ({
                  left: pos.left,
                  top: pos.top,
                  right: pos.left + 20,
                  bottom: pos.top + 20,
                  width: 20,
                  height: 20,
                  x: pos.left,
                  y: pos.top,
                  toJSON: () => ({}),
                }) as DOMRect;
            }
          }}
        />
      ))}
    </div>
  );
}

describe("useFlight", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(motionUtils, "prefersReducedMotion").mockReturnValue(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("animates moved tokens and clears data-flying after timeout", () => {
    const animateMock = vi.fn();
    Element.prototype.animate = animateMock;

    const { rerender, getByTestId } = render(
      <FlightTestHarness
        moment="m1"
        positions={{ a: { left: 10, top: 10 }, b: { left: 50, top: 50 } }}
      />,
    );

    const container = getByTestId("container");
    expect(container.dataset.flying).toBeUndefined();

    // Move token 'a' significantly, keep 'b' stationary
    rerender(
      <FlightTestHarness
        moment="m2"
        positions={{ a: { left: 100, top: 80 }, b: { left: 50, top: 50 } }}
      />,
    );

    expect(animateMock).toHaveBeenCalledTimes(1);
    expect(container.dataset.flying).toBe("true");

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(container.dataset.flying).toBeUndefined();
  });
});
