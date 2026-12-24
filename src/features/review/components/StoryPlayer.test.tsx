import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StoryPlayer from "./StoryPlayer";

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

  it("reads the slide aloud, shares it and closes", () => {
    expect(screen.getByTestId("story-text")).toHaveTextContent("one. more");
    fireEvent.click(screen.getByTestId("story-share"));
    expect(onShare).toHaveBeenCalledWith(slides[0]);
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.click(screen.getByTestId("story-close"));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
