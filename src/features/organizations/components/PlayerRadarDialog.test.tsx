import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import PlayerRadarDialog from "./PlayerRadarDialog";
import type { Player } from "../../../shared/api/endpoints";

describe("PlayerRadarDialog", () => {
  const player: Player = {
    id: "p1",
    user_id: "u1",
    organization_id: "o1",
    passing: 3,
    ball_control: 4,
    velocity: 5,
    shooting: 2,
    dribbling: 3,
    defending: 4,
  };

  it("updates slider values and saves player characteristics", async () => {
    const onUpdatePlayer = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <PlayerRadarDialog
        open={true}
        onClose={onClose}
        player={player}
        userName="Alice"
        onUpdatePlayer={onUpdatePlayer}
        actionLoading={false}
      />,
    );

    expect(screen.getByText(/Alice/)).toBeInTheDocument();
    const sliders = screen.getAllByRole("slider");
    expect(sliders).toHaveLength(6);

    fireEvent.change(sliders[0], { target: { value: 5 } });
    fireEvent.click(screen.getByTestId("radar-dialog-save-button"));

    await waitFor(() => {
      expect(onUpdatePlayer).toHaveBeenCalledWith(
        "p1",
        expect.objectContaining({ passing: 5 }),
      );
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("handles update failure without closing dialog", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const onUpdatePlayer = vi.fn().mockRejectedValue(new Error("Save failed"));
    const onClose = vi.fn();

    render(
      <PlayerRadarDialog
        open={true}
        onClose={onClose}
        player={player}
        userName="Alice"
        onUpdatePlayer={onUpdatePlayer}
        actionLoading={false}
      />,
    );

    fireEvent.click(screen.getByTestId("radar-dialog-save-button"));

    await waitFor(() => {
      expect(onUpdatePlayer).toHaveBeenCalled();
    });
    expect(onClose).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });
});
