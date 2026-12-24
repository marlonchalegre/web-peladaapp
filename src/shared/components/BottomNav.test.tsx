import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BottomNav from "./BottomNav";

describe("BottomNav", () => {
  const renderAt = (path: string) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <BottomNav />
      </MemoryRouter>,
    );

  it("renders the three navigation links", () => {
    renderAt("/home");
    expect(screen.getByTestId("bottom-nav-home")).toHaveAttribute(
      "href",
      "/home",
    );
    expect(screen.getByTestId("bottom-nav-groups")).toHaveAttribute(
      "href",
      "/groups",
    );
    expect(screen.getByTestId("bottom-nav-profile")).toHaveAttribute(
      "href",
      "/profile",
    );
    expect(screen.getByLabelText("navigation.navLabel")).toBeInTheDocument();
  });

  it.each([
    ["/home", "home"],
    ["/groups", "groups"],
    ["/organizations/org-1", "groups"],
    ["/profile", "profile"],
  ])("marks the current section on %s", (path, key) => {
    renderAt(path);
    const current = screen
      .getAllByRole("link", { hidden: true })
      .filter((link) => link.getAttribute("aria-current") === "page");
    expect(current).toEqual([screen.getByTestId(`bottom-nav-${key}`)]);
  });
});
