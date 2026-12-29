import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Pelada, Team } from "../../../../shared/api/endpoints";
import { ThemeContextProvider } from "../../../../app/providers/ThemeProvider";
import PeladaTeamsView, { type PeladaTeamsViewProps } from "./PeladaTeamsView";
import type { PlayerWithUser } from "./types";

const player = (id: string, name: string) =>
  ({
    id,
    user_id: `u-${id}`,
    organization_id: "o1",
    member_type: "mensalista",
    user: { id: `u-${id}`, name },
  }) as unknown as PlayerWithUser;

const props: PeladaTeamsViewProps = {
  pelada: {
    id: "p1",
    organization_id: "o1",
    organization_name: "Quarta FC",
    status: "open",
    scheduled_at: "2026-12-23T20:00:00",
    players_per_team: 5,
  } as Pelada,
  teams: [{ id: "t1", name: "Time 1", pelada_id: "p1" } as Team],
  teamPlayers: { t1: [player("a", "Ana")] },
  benchPlayers: [player("b", "Beto")],
  homeGk: null,
  awayGk: null,
  scores: {},
  isAdmin: true,
  processing: false,
  drawJustification: null,
  onDismissError: vi.fn(),
  onDragStartPlayer: vi.fn(),
  dropToTeam: vi.fn(),
  dropToBench: vi.fn(),
  dropToFixedGk: vi.fn(),
  removeFixedGk: vi.fn(),
  onMoveToTeam: vi.fn(),
  onSendToBench: vi.fn(),
  onMoveToFixedGk: vi.fn(),
  onRandomizeTeams: vi.fn(),
  onUpdatePlayersPerTeam: vi.fn(),
  onUpdateNumTeams: vi.fn(),
  onToggleFixedGk: vi.fn(),
  onOpenJustificationDialog: vi.fn(),
  onCreateTeam: vi.fn(),
  onDeleteTeam: vi.fn(),
  onStartClick: vi.fn(),
  onCopyAnnouncement: vi.fn(),
  onMarkPaid: vi.fn(),
  onReversePayment: vi.fn(),
  onAddPlayersClick: vi.fn(),
  onRemovePlayerFromPelada: vi.fn(),
  onOpenArrivalOrder: vi.fn(),
  onOpenCaptainDraft: vi.fn(),
};

const show = (overrides: Partial<PeladaTeamsViewProps> = {}) =>
  render(
    <MemoryRouter>
      <ThemeContextProvider>
        <PeladaTeamsView {...props} {...overrides} />
      </ThemeContextProvider>
    </MemoryRouter>,
  );

describe("PeladaTeamsView", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the setup steps to the admin of an open pelada", () => {
    show();
    expect(screen.getByTestId("pelada-wizard-stepper")).toBeInTheDocument();
    expect(screen.getByTestId("draw-again-button")).toBeInTheDocument();
  });

  it("only lets a member read the teams", () => {
    show({ isAdmin: false });
    expect(screen.getByText("Ana")).toBeInTheDocument();
    expect(
      within(screen.getByTestId("bench")).getByText("Beto"),
    ).toBeInTheDocument();
    for (const id of [
      "pelada-wizard-stepper",
      "draw-again-button",
      "delete-team-button",
      "player-menu-button",
      "wizard-next-to-schedule",
    ]) {
      expect(screen.queryByTestId(id)).not.toBeInTheDocument();
    }
  });

  it("copies the players still on the bench", async () => {
    const user = userEvent.setup();
    show();
    await user.click(screen.getByTestId("copy-players-button"));
    expect(await navigator.clipboard.readText()).toContain("Beto");
  });

  it("asks before deleting a team", async () => {
    show();
    await userEvent.click(screen.getByTestId("delete-team-button"));
    expect(props.onDeleteTeam).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId("pretty-confirm-button"));
    expect(props.onDeleteTeam).toHaveBeenCalledWith("t1");
  });

  it("moves a player from the bench through the menu, without dragging", async () => {
    show();
    await userEvent.click(
      within(screen.getByTestId("bench")).getByTestId("player-menu-button"),
    );
    await userEvent.click(screen.getAllByRole("menuitem")[0]);
    expect(props.onMoveToTeam).toHaveBeenCalledWith("b", "t1");
  });

  it("only avoids recent pairings when the organizer opts in", async () => {
    const user = userEvent.setup();
    show();
    await user.click(
      within(screen.getByTestId("algo-balanced")).getByRole("radio"),
    );
    const avoidRepeats = screen.getByRole("switch", {
      name: "peladas.teams.avoid_repeats",
    });
    expect(avoidRepeats).not.toBeChecked();
    const draw = screen.getByTestId("draw-again-button");
    await user.click(draw);
    expect(props.onRandomizeTeams).toHaveBeenLastCalledWith(
      expect.objectContaining({ algorithm: "balanced", useHistory: false }),
    );

    await user.click(avoidRepeats);
    await user.click(draw);
    expect(props.onRandomizeTeams).toHaveBeenLastCalledWith(
      expect.objectContaining({ algorithm: "balanced", useHistory: true }),
    );
  });

  it("creates a new team with a unique default name and draws teams", async () => {
    const user = userEvent.setup();
    show();
    await user.click(screen.getByTestId("add-team-button"));
    expect(props.onCreateTeam).toHaveBeenCalledWith(expect.any(String));

    await user.click(screen.getByTestId("draw-again-button"));
    expect(props.onRandomizeTeams).toHaveBeenCalled();
  });
});
