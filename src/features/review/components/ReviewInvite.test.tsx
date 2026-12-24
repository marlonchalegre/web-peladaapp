import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ReviewInvite from "./ReviewInvite";

describe("ReviewInvite", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders invite link during December season closing", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T12:00:00Z"));

    render(
      <MemoryRouter>
        <ReviewInvite />
      </MemoryRouter>,
    );

    const link = screen.getByTestId("review-invite");
    expect(link).toHaveAttribute("href", "/year-review/2026");
    expect(screen.getByText("2026")).toBeInTheDocument();
  });

  it("returns null outside the review season", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-15T12:00:00Z"));

    const { container } = render(
      <MemoryRouter>
        <ReviewInvite />
      </MemoryRouter>,
    );

    expect(container.firstChild).toBeNull();
  });
});
