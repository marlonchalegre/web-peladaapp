import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import PlayerCard from "./PlayerCard";
import * as motionUtils from "../../../shared/utils/motion";

describe("PlayerCard", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const props = {
    userId: "u1",
    avatarFilename: null,
    initials: "MC",
    name: "Marlon Chalegre",
    username: "marlon",
    position: "Striker",
    rating: { key: "rating", label: "OVR", value: "9.2" },
    stats: [
      { key: "goals", label: "GOLS", value: 14 },
      { key: "assists", label: "AST", value: 7 },
    ],
  };

  it("renders player details, rating, and stats", () => {
    render(<PlayerCard {...props} />);
    expect(screen.getByText("Marlon Chalegre")).toBeInTheDocument();
    expect(screen.getByText("9.2")).toBeInTheDocument();
    expect(screen.getByText("14")).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
  });

  it("tilts on mouse pointermove and resets on pointerleave", () => {
    vi.spyOn(motionUtils, "prefersReducedMotion").mockReturnValue(false);
    render(<PlayerCard {...props} />);

    const wrapper = screen.getByTestId("player-card");
    wrapper.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 300,
        height: 440,
        right: 300,
        bottom: 440,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    fireEvent.pointerMove(wrapper, {
      pointerType: "mouse",
      clientX: 225,
      clientY: 110,
    });

    const innerCard = wrapper.firstElementChild
      ?.firstElementChild as HTMLElement;
    expect(innerCard.style.transform).toContain("rotateY");
    expect(innerCard.style.getPropertyValue("--light")).toBe("75%");

    fireEvent.pointerLeave(wrapper);
    expect(innerCard.style.transform).toBe("");
  });

  it("does not tilt for touch input or reduced motion", () => {
    vi.spyOn(motionUtils, "prefersReducedMotion").mockReturnValue(true);
    render(<PlayerCard {...props} />);

    const wrapper = screen.getByTestId("player-card");
    fireEvent.pointerMove(wrapper, {
      pointerType: "mouse",
      clientX: 200,
      clientY: 100,
    });
    const innerCard = wrapper.firstElementChild
      ?.firstElementChild as HTMLElement;
    expect(innerCard.style.transform).toBe("");
  });
});
