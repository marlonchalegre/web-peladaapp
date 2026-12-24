import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import DrawJustificationCard from "./DrawJustificationCard";
import type {
  DrawChemistryJustification,
  DrawTacticalJustification,
} from "../../../shared/api/endpoints";

const chemistryJustification: DrawChemistryJustification = {
  algorithm: "gemini",
  source: "board",
  players_considered: 10,
  use_history: false,
  history: { enabled: false },
  benched: [{ name: "Felipe M.", grade: 6.5 }],
  teams: [],
  metrics: {
    squad_mean: 7.42,
    overall_gap: 0.15,
    defense_gap: 0.1,
    offense_gap: 0.2,
  },
};

const tacticalJustification: DrawTacticalJustification = {
  algorithm: "gpt",
  source: "board",
  players_considered: 10,
  use_history: false,
  history: { enabled: false },
  benched: [],
  teams: [],
  metrics: {
    squad_mean: 7.1,
    team_mean_gap: 0.32,
    sector_gap: 0.4,
  },
};

describe("DrawJustificationCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("names no algorithm when there is no justification", () => {
    render(<DrawJustificationCard justification={null} />);
    expect(
      screen.getByText("peladas.draw.justification.title"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/peladas\.detail\.draw\.algorithm/),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("peladas.draw.justification.view_full"),
    ).not.toBeInTheDocument();
  });

  it("does not render team average balance row when teamAverages is empty", () => {
    render(<DrawJustificationCard justification={null} teamAverages={[]} />);
    expect(
      screen.queryByText(/peladas\.draw\.justification\.team_avg_balance/),
    ).not.toBeInTheDocument();
  });

  it("renders the gemini method and chemistry metrics", () => {
    render(
      <DrawJustificationCard
        justification={chemistryJustification}
        teamAverages={[
          { name: "Time 1", avg: 7.6, count: 5 },
          { name: "Time 2", avg: 7.2, count: 5 },
        ]}
      />,
    );
    expect(
      screen.getByText("peladas.detail.draw.algorithm.gemini.name"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("peladas.draw.justification.squad_mean"),
    ).toBeInTheDocument();
    expect(screen.getByText("7,42")).toBeInTheDocument();
    expect(
      screen.getByText("peladas.draw.justification.gap_overall"),
    ).toBeInTheDocument();
    expect(screen.getByText("0,150")).toBeInTheDocument();
    expect(
      screen.getByText("peladas.draw.justification.gap_defense"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("peladas.draw.justification.gap_attack"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("peladas.draw.justification.team_avg_balance"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("peladas.draw.justification.view_full"),
    ).not.toBeInTheDocument();
  });

  it("renders the GPT method and tactical metrics", () => {
    render(<DrawJustificationCard justification={tacticalJustification} />);
    expect(
      screen.getByText("peladas.detail.draw.algorithm.gpt.name"),
    ).toBeInTheDocument();
    expect(screen.getByText("7,10")).toBeInTheDocument();
    expect(screen.getByText("0,320")).toBeInTheDocument();
    expect(
      screen.getByText("peladas.draw.justification.gap_sector"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("peladas.draw.justification.gap_defense"),
    ).not.toBeInTheDocument();
  });

  it("lists benched players waiting for a slot", () => {
    render(<DrawJustificationCard justification={chemistryJustification} />);
    expect(
      screen.getByText("peladas.draw.justification.benched_text"),
    ).toBeInTheDocument();
  });

  it("renders history highlights, fixed goalkeepers, and opens full justification dialog", () => {
    const onOpenDialog = vi.fn();
    const historyJustification: DrawChemistryJustification = {
      ...chemistryJustification,
      use_history: true,
      history: {
        enabled: true,
        moves: [{ name: "Ana", from: 1, to: 2 }],
      },
      teams: [
        {
          name: "Time 1",
          avg: 7.5,
          champion_pairs: [{ players: ["Ana", "Beto"], times_together: 3 }],
        } as unknown as DrawChemistryJustification["teams"][number],
      ],
    };

    render(
      <DrawJustificationCard
        justification={historyJustification}
        homeGkName="GK1"
        awayGkName="GK2"
        onOpenDialog={onOpenDialog}
      />,
    );

    expect(
      screen.getByText("peladas.draw.justification.champion_pair_text"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("peladas.draw.justification.history_moves_text"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("peladas.draw.justification.fixed_gk_text"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText("peladas.draw.justification.view_full"));
    expect(onOpenDialog).toHaveBeenCalledTimes(1);
  });

  it("warns about incomplete teams when a team is below playersPerTeam", () => {
    render(
      <DrawJustificationCard
        justification={chemistryJustification}
        playersPerTeam={5}
        teamAverages={[{ name: "Time 1", avg: 7.5, count: 3 }]}
      />,
    );
    expect(
      screen.getByText("peladas.draw.justification.incomplete_teams"),
    ).toBeInTheDocument();
  });

  it("invokes onOpenDialog from the full-justification button", () => {
    const onOpenDialog = vi.fn();
    render(
      <DrawJustificationCard
        justification={chemistryJustification}
        onOpenDialog={onOpenDialog}
      />,
    );
    fireEvent.click(screen.getByText("peladas.draw.justification.view_full"));
    expect(onOpenDialog).toHaveBeenCalledTimes(1);
  });

  it("shows the heuristic disclaimer", () => {
    render(<DrawJustificationCard justification={null} />);
    expect(
      screen.getByText("peladas.draw.justification.heuristic_caveat"),
    ).toBeInTheDocument();
  });
});
