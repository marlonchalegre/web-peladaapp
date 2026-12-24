import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ComponentProps } from "react";
import PeladaTabsBar, { type PeladaTabKey } from "./PeladaTabsBar";

describe("PeladaTabsBar", () => {
  const renderBar = (
    active: PeladaTabKey = "teams",
    extra: Partial<ComponentProps<typeof PeladaTabsBar>> = {},
  ) =>
    render(
      <MemoryRouter>
        <PeladaTabsBar peladaId="p1" active={active} {...extra} />
      </MemoryRouter>,
    );

  it("renders all five tab links", () => {
    renderBar();
    expect(
      screen.getByLabelText("peladas.tabs.aria_label"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /peladas\.tabs\.attendance/ }),
    ).toHaveAttribute("href", "/peladas/p1/attendance");
    expect(
      screen.getByRole("link", { name: /peladas\.tabs\.teams/ }),
    ).toHaveAttribute("href", "/peladas/p1");
    expect(
      screen.getByRole("link", { name: /peladas\.tabs\.voting/ }),
    ).toHaveAttribute("href", "/peladas/p1/voting");
    expect(
      screen.getByRole("link", { name: /peladas\.tabs\.results/ }),
    ).toHaveAttribute("href", "/peladas/p1/matches?tab=sumula");
  });

  it("formats the date label from day and month", () => {
    renderBar("teams", { dayStr: "16", monthStr: "09" });
    expect(screen.getAllByText("Pelada 16/09")[0]).toBeInTheDocument();
  });

  it("renders the raw day/month values without padding", () => {
    renderBar("teams", { dayStr: 9, monthStr: 5 });
    expect(screen.getAllByText("Pelada 9/5")[0]).toBeInTheDocument();
  });

  it("prefers an explicit dateStr over day/month", () => {
    renderBar("teams", { dateStr: "24/09", dayStr: 1, monthStr: 1 });
    expect(screen.getAllByText("Pelada 24/09")[0]).toBeInTheDocument();
  });

  it("falls back to a bare label when no date is given", () => {
    renderBar("teams");
    expect(screen.getAllByText("Pelada")[0]).toBeInTheDocument();
  });

  it("names the group and goes back to it when the group is known", () => {
    renderBar("teams", { orgId: "o1", orgName: "Quarta FC", dateStr: "24/09" });
    expect(
      screen.getAllByText("Quarta FC, pelada 24/09")[0],
    ).toBeInTheDocument();
    expect(screen.getByTestId("context-back-button")).toHaveAttribute(
      "href",
      "/organizations/o1",
    );
  });

  it("shows the confirmed count badge on the attendance tab", () => {
    renderBar("attendance", { confirmedCount: 7 });
    expect(
      screen.getByRole("link", { name: /peladas\.tabs\.attendance\s*7/ }),
    ).toBeInTheDocument();
  });

  it("omits the badge when there is no count", () => {
    renderBar("attendance");
    expect(
      screen.getByRole("link", { name: "peladas.tabs.attendance" }),
    ).toBeInTheDocument();
  });

  it("points PARTIDAS to the schedule builder while the pelada is open", () => {
    renderBar("matches", { isPeladaOpen: true });
    expect(
      screen.getByRole("link", { name: /peladas\.tabs\.matches/ }),
    ).toHaveAttribute("href", "/peladas/p1/build-schedule");
  });

  it("points PARTIDAS to the matches page when the pelada is closed", () => {
    renderBar("matches", { status: "closed" });
    expect(
      screen.getByRole("link", { name: /peladas\.tabs\.matches/ }),
    ).toHaveAttribute("href", "/peladas/p1/matches");
  });

  it("lets isPeladaOpen override the status-derived route", () => {
    renderBar("matches", { status: "closed", isPeladaOpen: true });
    expect(
      screen.getByRole("link", { name: /peladas\.tabs\.matches/ }),
    ).toHaveAttribute("href", "/peladas/p1/build-schedule");
  });

  it("treats an unknown status without isPeladaOpen as closed", () => {
    renderBar("matches", { status: "running" });
    expect(
      screen.getByRole("link", { name: /peladas\.tabs\.matches/ }),
    ).toHaveAttribute("href", "/peladas/p1/matches");
  });
});
