import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import SkipLink from "./SkipLink";

it("points to the content it jumps to", () => {
  render(<SkipLink targetId="main-content" />);
  expect(screen.getByRole("link")).toHaveAttribute("href", "#main-content");
});
