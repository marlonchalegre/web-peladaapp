import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import UserProfileView from "./UserProfileView";
import type { User, UserProfileDashboard } from "../../../shared/api/endpoints";

vi.mock("../../../shared/share/loadAvatar", () => ({
  loadAvatar: vi.fn().mockResolvedValue(null),
  drawAvatar: vi.fn(),
}));

describe("UserProfileView", () => {
  const user: User = {
    id: "u1",
    name: "Marlon",
    username: "marlon",
    email: "m@example.com",
    position: "Striker",
  };

  it("renders empty state when dashboard has no recent peladas", () => {
    render(
      <MemoryRouter>
        <UserProfileView
          user={user}
          name="Marlon"
          username="marlon"
          position="Striker"
          initials="MC"
          avatarFilename={null}
          dashboard={null}
        />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("profile-hero")).toBeInTheDocument();
    expect(screen.getByTestId("profile-recent")).toBeInTheDocument();
  });

  it("renders full dashboard, expands recent matches beyond 5, and opens ShareCardDialog", async () => {
    const recent_peladas = Array.from({ length: 7 }, (_, i) => ({
      pelada_id: `pel-${i + 1}`,
      organization_id: "org-1",
      organization_name: `Org ${i + 1}`,
      scheduled_at: `2026-05-0${i + 1}T20:00:00Z`,
      players_count: 14,
      matches_count: 5,
      user: {
        goals: i + 1,
        assists: 1,
        is_mvp: i === 0,
        team_position: i === 0 ? 1 : 2,
      },
    }));

    const dashboard: UserProfileDashboard = {
      year: 2026,
      summary: {
        matches_played: 20,
        goals: 12,
        assists: 6,
        titles: 3,
        mvps: 2,
        avg_rating: 8.4,
      },
      skills: {
        passing: 4,
        ball_control: 4,
        velocity: 5,
        shooting: 5,
        dribbling: 4,
        defending: 3,
      },
      presence: [
        { week_start: "2026-05-01", status: "present" },
        { week_start: "2026-05-08", status: "absent" },
        { week_start: "2026-05-15", status: "no_game" },
      ],
      recent_peladas,
      groups: [
        {
          id: "org-1",
          name: "Pelada de Quinta",
          role: "admin",
          matches_played: 10,
          goals: 5,
          assists: 2,
          titles: 1,
          mvps: 1,
        },
      ],
    } as unknown as UserProfileDashboard;

    render(
      <MemoryRouter>
        <UserProfileView
          user={user}
          name="Marlon"
          username="marlon"
          position="Striker"
          initials="MC"
          avatarFilename={null}
          dashboard={dashboard}
        />
      </MemoryRouter>,
    );

    // Initially only 5 recent peladas are shown
    expect(screen.getByText("Org 1")).toBeInTheDocument();
    expect(screen.queryByText("Org 7")).not.toBeInTheDocument();

    // Expand all
    fireEvent.click(screen.getByText("user.profile.show_all"));
    expect(screen.getByText("Org 7")).toBeInTheDocument();

    // Open share card dialog
    fireEvent.click(screen.getByTestId("share-card-open"));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });
});
