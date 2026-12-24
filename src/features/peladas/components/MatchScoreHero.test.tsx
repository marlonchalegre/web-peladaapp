import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import MatchScoreHero from "./MatchScoreHero";
import type { Match } from "../../../shared/api/endpoints";
import type { StandingRow } from "../utils/standingsUtils";

describe("MatchScoreHero", () => {
  const match: Match = {
    id: "m1",
    pelada_id: "p1",
    sequence: 1,
    home_team_id: "t1",
    away_team_id: "t2",
    home_score: 2,
    away_score: 1,
    status: "in_progress",
    stage: "final",
  };
  const standings: StandingRow[] = [
    {
      teamId: "t1",
      name: "Time A",
      wins: 1,
      draws: 0,
      losses: 0,
      goalsFor: 2,
      goalsAgainst: 1,
      goalDifference: 1,
    },
    {
      teamId: "t2",
      name: "Time B",
      wins: 0,
      draws: 0,
      losses: 1,
      goalsFor: 1,
      goalsAgainst: 2,
      goalDifference: -1,
    },
  ];

  const makeProps = () => ({
    match,
    homeTeamName: "Time A",
    awayTeamName: "Time B",
    isAdmin: true,
    isPeladaClosed: false,
    totalMatches: 4,
    standings,
    clockLabel: "05:12",
    running: false,
    onToggleHistory: vi.fn(),
    onToggleRun: vi.fn(),
    onOpenResetConfirm: vi.fn(),
    onEndMatch: vi.fn(),
    updating: false,
    finished: false,
    isEditing: false,
    onToggleEdit: vi.fn(),
    isMirrored: false,
    onToggleMirror: vi.fn(),
  });

  it("renders team names, positions, score, clock, and triggers admin controls", () => {
    const props = makeProps();
    render(<MatchScoreHero {...props} />);

    expect(screen.getByTestId("hero-home-name")).toHaveTextContent("Time A");
    expect(screen.getByTestId("hero-away-name")).toHaveTextContent("Time B");
    expect(screen.getByText("1º")).toBeInTheDocument();
    expect(screen.getByText("2º")).toBeInTheDocument();
    expect(screen.getByText("05:12")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("toggle-history-drawer"));
    expect(props.onToggleHistory).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("toggle-mirror-sides"));
    expect(props.onToggleMirror).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("start-match-timer-button"));
    expect(props.onToggleRun).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("end-match-button"));
    expect(props.onEndMatch).toHaveBeenCalled();

    // Open reset menu and trigger both session and match resets
    fireEvent.click(screen.getByTestId("hero-options-button"));
    fireEvent.click(screen.getByTestId("reset-match-timer-button"));
    expect(props.onOpenResetConfirm).toHaveBeenCalledWith("match");

    fireEvent.click(screen.getByTestId("hero-options-button"));
    fireEvent.click(screen.getByTestId("reset-session-timer-button"));
    expect(props.onOpenResetConfirm).toHaveBeenCalledWith("session");
  });

  it("renders running state and finished state", () => {
    const props = makeProps();
    const { rerender } = render(
      <MatchScoreHero {...props} isMirrored={true} running={true} />,
    );
    expect(screen.getByTestId("pause-match-timer-button")).toBeInTheDocument();

    rerender(<MatchScoreHero {...props} finished={true} />);
    expect(screen.getByTestId("match-status-text")).toBeInTheDocument();
  });
});
