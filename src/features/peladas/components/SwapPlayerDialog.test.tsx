import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import SwapPlayerDialog from "./SwapPlayerDialog";
import { ThemeContextProvider } from "../../../app/providers/ThemeProvider";
import type { Player, User } from "../../../shared/api/endpoints";

import { api } from "../../../shared/api/client";

vi.mock("../../../shared/api/client", () => ({ api: { post: vi.fn() } }));

const mockUser = (id: number, name: string, position: string): User => ({
  id: String(id),
  name,
  username: name.toLowerCase(),
  email: `${name.toLowerCase()}@example.com`,
  position,
});

const mockPlayer = (id: number, user: User): Player & { user: User } => ({
  id: String(id),
  user_id: String(user.id),
  organization_id: "1",
  member_type: "mensalista",
  grade: 8,
  user,
});

describe("SwapPlayerDialog", () => {
  const targetPlayers = [
    mockPlayer(1, mockUser(101, "Defender One", "Defender")),
    mockPlayer(2, mockUser(102, "Striker One", "Striker")),
    mockPlayer(3, mockUser(103, "GK One", "Goalkeeper")),
  ];

  const incomingPlayer = mockPlayer(4, mockUser(104, "Striker Two", "Striker"));

  it("renders sorted players by position (GK first)", () => {
    render(
      <ThemeContextProvider>
        <SwapPlayerDialog
          peladaId="night"
          targetId="target"
          sourceId={null}
          open={true}
          onClose={() => {}}
          incomingPlayer={incomingPlayer}
          targetTeamName="Team A"
          targetTeamPlayers={targetPlayers}
          onSwap={() => {}}
        />
      </ThemeContextProvider>,
    );

    const playerNames = screen.getAllByRole("button").map((b) => b.textContent);
    // Role button includes Cancel at the end
    expect(playerNames[0]).toContain("GK One");
    expect(playerNames[1]).toContain("Defender One");
    expect(playerNames[2]).toContain("Striker One");
  });

  it("warns before confirming a swap and never swaps on a failed preview", async () => {
    const stats = { grade: 8, attack: 0.4, defending: 3, velocity: 4 };
    vi.mocked(api.post)
      .mockRejectedValueOnce(new Error("stale"))
      .mockResolvedValueOnce({
        overall: "worse",
        teams: [
          {
            team_id: "target",
            name: "Team A",
            before: stats,
            after: { ...stats, attack: 0.2, defending: 2 },
            changes: {
              grade: "flat",
              attack: "down",
              defending: "down",
              velocity: "flat",
            },
            weaknesses: ["attack", "defending"],
            overcorrection: true,
            weakest_both: true,
          },
        ],
      });
    const onSwap = vi.fn();
    render(
      <ThemeContextProvider>
        <SwapPlayerDialog
          peladaId="night"
          targetId="target"
          sourceId={null}
          open={true}
          onClose={() => {}}
          incomingPlayer={incomingPlayer}
          targetTeamName="Team A"
          targetTeamPlayers={targetPlayers}
          onSwap={onSwap}
        />
      </ThemeContextProvider>,
    );

    fireEvent.click(screen.getByText("Defender One"));
    await screen.findByText("peladas.dialog.swap.error");
    expect(screen.queryByTestId("confirm-swap")).toBeNull();
    fireEvent.click(screen.getByText("common.back"));
    fireEvent.click(screen.getByText("Defender One"));
    await screen.findByText("peladas.dialog.swap.warning");
    expect(screen.getByText("peladas.dialog.swap.worse")).toBeVisible();
    expect(onSwap).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("confirm-swap"));
    expect(onSwap).toHaveBeenCalledWith("1");
  });

  it("calls onClose when cancel is clicked", () => {
    const onClose = vi.fn();
    render(
      <ThemeContextProvider>
        <SwapPlayerDialog
          peladaId="night"
          targetId="target"
          sourceId={null}
          open={true}
          onClose={onClose}
          incomingPlayer={incomingPlayer}
          targetTeamName="Team A"
          targetTeamPlayers={targetPlayers}
          onSwap={() => {}}
        />
      </ThemeContextProvider>,
    );

    fireEvent.click(screen.getByText("common.cancel"));
    expect(onClose).toHaveBeenCalled();
  });
});
