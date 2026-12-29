import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThemeContextProvider } from "../../../app/providers/ThemeProvider";
import type { SwapImpact, SwapPreview } from "../../../shared/api/endpoints";
import SwapImpactReport from "./SwapImpactReport";

const team: SwapImpact = {
  team_id: "t3",
  name: "Time 3",
  before: { attack: 0.4, defending: 3, velocity: 3, grade: 7.78 },
  after: { attack: 0.375, defending: 3.25, velocity: 3, grade: 7.8 },
  changes: { attack: "down", defending: "up", velocity: "flat", grade: "flat" },
  weaknesses: [],
  extreme_attack: false,
  weakest_both: false,
  overcorrection: false,
};

function report(
  overall: SwapPreview["overall"],
  impact: Partial<SwapImpact> = {},
) {
  return (
    <ThemeContextProvider>
      <SwapImpactReport
        preview={{ overall, teams: [{ ...team, ...impact }] }}
        initialTeams={[
          {
            index: 0,
            name: team.name,
            team_id: team.team_id,
            balance: { ...team.before, defending: 3.5 },
            mean: 7.78,
            formation: "2-2-2",
            players: [],
          },
        ]}
      />
    </ThemeContextProvider>
  );
}

describe("swap impact report", () => {
  it("distinguishes a global gain from a local loss and a small change", () => {
    render(report("improved"));
    expect(screen.getByText("peladas.dialog.swap.improved")).toBeVisible();
    expect(screen.getByRole("table", { name: team.name })).toBeVisible();
    expect(screen.getByText("↓ 0,025")).toBeVisible();
    expect(screen.getByText("↑ 0,25")).toBeVisible();
    expect(screen.getByText("≈ 0,02")).toBeVisible();
    expect(
      screen.getByRole("cell", { name: "peladas.dialog.swap.down" }),
    ).toBeInTheDocument();
  });

  it("identifies a single weakness, an extreme attack and accumulated losses", () => {
    const { rerender } = render(report("neutral", { weaknesses: ["attack"] }));
    expect(screen.getByText("peladas.dialog.swap.neutral")).toBeVisible();
    expect(screen.getByText("peladas.dialog.swap.attention")).toBeVisible();
    rerender(
      report("worse", {
        extreme_attack: true,
        overcorrection: true,
        weaknesses: ["attack"],
      }),
    );
    expect(screen.getByText("peladas.dialog.swap.extreme")).toBeVisible();
    expect(screen.queryByText("peladas.dialog.swap.attention")).toBeNull();
    rerender(report("worse", { weakest_both: true }));
    expect(screen.getByText("peladas.dialog.swap.cumulative")).toBeVisible();
    rerender(
      report("worse", {
        overcorrection: true,
        weaknesses: ["attack", "velocity"],
      }),
    );
    expect(screen.getByText("peladas.dialog.swap.multiple")).toBeVisible();
  });
});
