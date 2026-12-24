import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SquadSlots from "./SquadSlots";

describe("SquadSlots", () => {
  it("renders total slots with taken slots filled", () => {
    render(<SquadSlots taken={3} total={5} />);
    const container = screen.getByTestId("squad-slots");
    expect(container.children).toHaveLength(5);
    const filled = container.querySelectorAll("[data-filled='true']");
    expect(filled).toHaveLength(3);
  });

  it("expands beyond total when taken exceeds total", () => {
    render(<SquadSlots taken={7} total={5} />);
    const container = screen.getByTestId("squad-slots");
    expect(container.children).toHaveLength(7);
    const filled = container.querySelectorAll("[data-filled='true']");
    expect(filled).toHaveLength(7);
  });
});
