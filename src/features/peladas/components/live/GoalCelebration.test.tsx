import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "@mui/material";
import theme from "../../../../lib/theme";
import GoalCelebration from "./GoalCelebration";

const view = (matchId: string, homeScore: number, awayScore: number) => (
  <ThemeProvider theme={theme}>
    <GoalCelebration
      matchId={matchId}
      homeScore={homeScore}
      awayScore={awayScore}
      homeName="Time 1"
      awayName="Time 2"
    />
  </ThemeProvider>
);

describe("GoalCelebration", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("stays quiet when the score is only loaded", () => {
    render(view("m1", 2, 1));
    expect(screen.queryByTestId("goal-celebration")).toBeNull();
  });

  it("celebrates the side that scored and then leaves", () => {
    const { rerender } = render(view("m1", 0, 0));
    rerender(view("m1", 0, 1));
    expect(screen.getByTestId("goal-celebration")).toHaveAttribute(
      "data-side",
      "away",
    );
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByTestId("goal-celebration")).toBeNull();
  });

  it("ignores a goal taken back and a change of match", () => {
    const { rerender } = render(view("m1", 1, 0));
    rerender(view("m1", 0, 0));
    expect(screen.queryByTestId("goal-celebration")).toBeNull();
    rerender(view("m2", 3, 2));
    expect(screen.queryByTestId("goal-celebration")).toBeNull();
  });
});
