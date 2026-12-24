import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import GroupTabsBar, { type GroupTabKey } from "./GroupTabsBar";

describe("GroupTabsBar", () => {
  const renderBar = (
    active: GroupTabKey = "agenda",
    extra: {
      playersCount?: number;
      financePending?: number;
      isAdmin?: boolean;
    } = {},
  ) =>
    render(
      <MemoryRouter>
        <GroupTabsBar
          orgId="org-1"
          orgName="100Fôlego"
          active={active}
          {...extra}
        />
      </MemoryRouter>,
    );

  it("renders non-admin tabs and hides admin tabs when isAdmin is false", () => {
    renderBar("agenda", { isAdmin: false });
    expect(
      screen.getByLabelText("organizations.tabs.aria_label"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/organizations\.tabs\.agenda|AGENDA/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/organizations\.tabs\.roster|ELENCO/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/organizations\.tabs\.statistics|ESTATÍSTICAS/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/organizations\.tabs\.finance|FINANCEIRO/),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/organizations\.tabs\.settings|AJUSTES/),
    ).not.toBeInTheDocument();
  });

  it("renders the group name and all five tabs when isAdmin is true", () => {
    renderBar("agenda", { isAdmin: true });
    expect(
      screen.getByLabelText("organizations.tabs.aria_label"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/organizations\.tabs\.agenda|AGENDA/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/organizations\.tabs\.roster|ELENCO/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/organizations\.tabs\.statistics|ESTATÍSTICAS/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/organizations\.tabs\.finance|FINANCEIRO/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/organizations\.tabs\.settings|AJUSTES/),
    ).toBeInTheDocument();
  });

  it("links each tab to its page when isAdmin is true", () => {
    renderBar("agenda", { isAdmin: true });
    const base = "/organizations/org-1";
    const href = (tab: string) =>
      screen
        .getByRole("link", { name: `organizations.tabs.${tab}` })
        .getAttribute("href");

    expect(href("agenda")).toBe(base);
    expect(href("roster")).toBe(`${base}/management?tab=members`);
    expect(href("statistics")).toBe(`${base}/statistics`);
    expect(href("finance")).toBe(`${base}/management?tab=finance`);
    expect(href("settings")).toBe(`${base}/management?tab=settings`);
  });

  it("names the group outside the agenda, whose heading already does", () => {
    renderBar("statistics");
    expect(screen.getAllByText("100Fôlego")[0]).toBeInTheDocument();
  });

  it("shows positive counts next to ELENCO and FINANCEIRO", () => {
    renderBar("agenda", {
      playersCount: 12,
      financePending: 3,
      isAdmin: true,
    });
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("hides counts when zero or unset", () => {
    renderBar("agenda", {
      playersCount: 0,
      financePending: 0,
      isAdmin: true,
    });
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });
});
