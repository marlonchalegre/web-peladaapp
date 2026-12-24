import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import StatStrip from "./StatStrip";

describe("StatStrip", () => {
  it("shrinks the figures to the longest one instead of cutting it", () => {
    render(
      <StatStrip
        items={[
          { key: "peladas", label: "Peladas", value: 41, testId: "peladas" },
          { key: "goals", label: "Gols", value: 1041, testId: "goals" },
          { key: "average", label: "Gols por pelada", value: "25,4" },
        ]}
      />,
    );
    const goals = screen.getByTestId("goals");
    expect(goals).toHaveTextContent("1041");
    const style = getComputedStyle(goals);
    expect(style.textOverflow).not.toBe("ellipsis");
    expect(style.overflow).not.toBe("hidden");
  });
});
