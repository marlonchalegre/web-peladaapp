import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RatingInput from "./RatingInput";

describe("RatingInput", () => {
  const onCommit = vi.fn();
  const type = (value: string) => {
    const input = screen.getByLabelText("Nota");
    fireEvent.change(input, { target: { value } });
    return input;
  };

  beforeEach(() => {
    onCommit.mockClear();
    render(<RatingInput label="Nota" value={7} onCommit={onCommit} />);
  });

  it("saves once, when the person leaves the field", () => {
    const input = type("8.5");
    expect(onCommit).not.toHaveBeenCalled();
    fireEvent.blur(input);
    expect(onCommit).toHaveBeenCalledExactlyOnceWith(8.5);
  });

  it("keeps the rating between 0 and 10", () => {
    fireEvent.keyDown(type("42"), { key: "Enter" });
    expect(onCommit).toHaveBeenCalledWith(10);
  });

  it("does not save an empty or unchanged value", () => {
    fireEvent.blur(type(""));
    fireEvent.blur(type("7"));
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Nota")).toHaveValue(7);
  });
});
