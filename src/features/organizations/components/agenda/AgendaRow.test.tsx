import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AgendaRow from "./AgendaRow";
import type {
  Pelada,
  PeladaHistoryEntry,
} from "../../../../shared/api/endpoints";

describe("AgendaRow", () => {
  it("renders closed pelada with history facts and personal achievements", () => {
    const pelada: Pelada = {
      id: "pel-1",
      organization_id: "org-1",
      scheduled_at: "2026-05-10T20:00:00Z",
      status: "closed",
    };
    const history = {
      pelada_id: "pel-1",
      players_count: 14,
      matches_count: 6,
      user: {
        team_position: 1,
        is_mvp: true,
        goals: 4,
        assists: 2,
      },
    } as unknown as PeladaHistoryEntry;

    render(
      <MemoryRouter>
        <AgendaRow pelada={pelada} history={history} />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/organizations\.agenda\.players/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/organizations\.agenda\.matches/),
    ).toBeInTheDocument();
    expect(screen.getByText("organizations.agenda.you")).toBeInTheDocument();
  });

  it("renders open pelada and triggers onDelete from admin menu", () => {
    const onDelete = vi.fn();
    const pelada: Pelada = {
      id: "pel-2",
      organization_id: "org-1",
      scheduled_at: "2026-06-01T19:00:00Z",
      status: "open",
      confirmed_count: 8,
      max_players: 16,
    };

    render(
      <MemoryRouter>
        <AgendaRow pelada={pelada} onDelete={onDelete} />
      </MemoryRouter>,
    );

    expect(
      screen.getByText("organizations.agenda.confirmed_of"),
    ).toBeInTheDocument();

    const menuBtn = screen.getByTestId("pelada-menu-pel-2");
    fireEvent.click(menuBtn);
    const deleteItem = screen.getByTestId("delete-pelada-pel-2");
    fireEvent.click(deleteItem);

    expect(onDelete).toHaveBeenCalledWith(pelada);
  });
});
