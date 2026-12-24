import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import PlayerActionMenu from "./PlayerActionMenu";
import type { Team } from "../../../../shared/api/endpoints";
import type { PlayerWithUser } from "./types";

describe("PlayerActionMenu", () => {
  const teams: Team[] = [
    { id: "t1", pelada_id: "p1", name: "Time A" },
    { id: "t2", pelada_id: "p1", name: "Time B" },
  ];
  const player = {
    id: "pl1",
    organization_id: "o1",
    user_id: "u1",
    user: { id: "u1", name: "Carlos", username: "carlos" },
  } as PlayerWithUser;

  const baseProps = {
    teams,
    fixedGoalkeepers: true,
    feePaid: false as boolean | null,
    onClose: vi.fn(),
    onMoveToTeam: vi.fn(),
    onSendToBench: vi.fn(),
    onMoveToFixedGk: vi.fn(),
    onMarkPaid: vi.fn(),
    onReversePayment: vi.fn(),
    onRemove: vi.fn(),
  };

  it("renders nothing when target is null", () => {
    const { container } = render(
      <PlayerActionMenu {...baseProps} target={null} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("invokes move to team, send to bench, fixed GK, mark paid, and remove", () => {
    const anchor = document.createElement("button");
    document.body.appendChild(anchor);

    const { rerender } = render(
      <PlayerActionMenu
        {...baseProps}
        target={{ anchor, player, teamId: "t1" }}
      />,
    );

    fireEvent.click(screen.getByText("peladas.teams.menu.move_to"));
    expect(baseProps.onMoveToTeam).toHaveBeenCalledWith("pl1", "t2");

    fireEvent.click(screen.getByTestId("move-to-home-gk-item"));
    expect(baseProps.onMoveToFixedGk).toHaveBeenCalledWith("pl1", "home");

    fireEvent.click(screen.getByTestId("move-to-away-gk-item"));
    expect(baseProps.onMoveToFixedGk).toHaveBeenCalledWith("pl1", "away");

    fireEvent.click(screen.getByTestId("menu-mark-paid"));
    expect(baseProps.onMarkPaid).toHaveBeenCalledWith("pl1");

    // Re-render with feePaid = true to test reverse payment
    rerender(
      <PlayerActionMenu
        {...baseProps}
        feePaid={true}
        target={{ anchor, player, teamId: "t1" }}
      />,
    );
    fireEvent.click(screen.getByText(/peladas\.teams\.menu\.send_to_bench/));
    expect(baseProps.onSendToBench).toHaveBeenCalledWith("pl1");

    fireEvent.click(screen.getByTestId("menu-remove-player-item"));
    expect(baseProps.onRemove).toHaveBeenCalledWith(player);

    document.body.removeChild(anchor);
  });
});
