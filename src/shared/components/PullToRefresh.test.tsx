import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PullToRefresh } from "./PullToRefresh";

describe("PullToRefresh", () => {
  it("does not announce loading while nobody is refreshing", () => {
    render(<PullToRefresh>page</PullToRefresh>);
    expect(screen.getByText("page")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).toBeNull();
  });
});
