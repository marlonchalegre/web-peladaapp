import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import DrawSettings from "./DrawSettings";
import type { PlayerWithUser } from "./types";

describe("DrawSettings", () => {
  const makeProps = () => ({
    algorithm: "classic" as const,
    onAlgorithmChange: vi.fn(),
    favorDrought: false,
    onFavorDroughtChange: vi.fn(),
    useHistory: false,
    onUseHistoryChange: vi.fn(),
    numTeams: 3,
    playersPerTeam: 5,
    onNumTeamsChange: vi.fn(),
    onPlayersPerTeamChange: vi.fn(),
    fixedGoalkeepers: false,
    onFixedGoalkeepersChange: vi.fn(),
    homeGk: null,
    awayGk: null,
    onDropFixedGk: vi.fn(),
    onRemoveFixedGk: vi.fn(),
    hasTeams: false,
    processing: false,
    onDraw: vi.fn(),
    onOpenArrivalOrder: vi.fn(),
    onOpenCaptainDraft: vi.fn(),
  });

  it("marks only the performance draw as beta before selection", () => {
    render(<DrawSettings {...makeProps()} />);
    expect(screen.getByTestId("algo-balanced")).toContainElement(
      screen.getByText("peladas.detail.draw.algorithm.balanced.tag"),
    );
  });

  it("offers the drought tie-break only for the performance draw", () => {
    const props = makeProps();
    const { rerender } = render(<DrawSettings {...props} />);
    expect(screen.queryByText("peladas.teams.favor_drought")).toBeNull();
    rerender(<DrawSettings {...props} algorithm="balanced" />);
    fireEvent.click(screen.getByText("peladas.teams.favor_drought"));
    expect(props.onFavorDroughtChange).toHaveBeenCalledWith(true);
  });

  it("increments and decrements team count and players per team", () => {
    const props = makeProps();
    render(<DrawSettings {...props} />);

    fireEvent.click(screen.getByTestId("num-teams-increment"));
    expect(props.onNumTeamsChange).toHaveBeenCalledWith(4);

    fireEvent.click(screen.getByTestId("num-teams-decrement"));
    expect(props.onNumTeamsChange).toHaveBeenCalledWith(2);

    fireEvent.click(screen.getByTestId("players-per-team-increment"));
    expect(props.onPlayersPerTeamChange).toHaveBeenCalledWith(6);

    fireEvent.click(screen.getByTestId("players-per-team-decrement"));
    expect(props.onPlayersPerTeamChange).toHaveBeenCalledWith(4);
  });

  it("changes draw algorithm, toggles switches, and triggers draw/manual actions", () => {
    const props = makeProps();
    render(<DrawSettings {...props} />);

    const radios = screen.getAllByRole("radio");
    fireEvent.click(radios[radios.length - 1]);
    expect(props.onAlgorithmChange).toHaveBeenCalled();

    const switches = screen.getAllByRole("switch");
    switches.forEach((sw) => fireEvent.click(sw));
    expect(props.onFixedGoalkeepersChange).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("draw-again-button"));
    expect(props.onDraw).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("open-arrival-order-button"));
    expect(props.onOpenArrivalOrder).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("open-captain-draft-button"));
    expect(props.onOpenCaptainDraft).toHaveBeenCalled();
  });

  it("renders fixed goalkeeper slots and removes assigned GK", () => {
    const props = makeProps();
    const gk = {
      id: "gk1",
      user: { id: "u1", name: "Taffarel" },
    } as unknown as PlayerWithUser;
    render(<DrawSettings {...props} fixedGoalkeepers={true} homeGk={gk} />);

    expect(screen.getByText("Taffarel")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /peladas\.teams\.gk_remove/i }),
    );
    expect(props.onRemoveFixedGk).toHaveBeenCalledWith("home");
  });
});
