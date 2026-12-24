import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Toast from "./Toast";

describe("Toast", () => {
  it("announces the message and can be dismissed", async () => {
    const onClose = vi.fn();
    render(<Toast message="Salvo" onClose={onClose} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Salvo");
    await userEvent.click(screen.getByRole("button"));
    expect(onClose).toHaveBeenCalled();
  });

  it("shows nothing without a message", () => {
    render(<Toast message={null} onClose={vi.fn()} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
