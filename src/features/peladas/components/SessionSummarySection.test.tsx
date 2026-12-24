import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SessionSummarySection from "./SessionSummarySection";
import { ThemeContextProvider } from "../../../app/providers/ThemeProvider";
import type { StandingRow } from "./StandingsPanel";
import type { PlayerStatRow } from "./PlayerStatsPanel";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: unknown) =>
      typeof fallback === "string" ? fallback : key,
    i18n: { language: "pt-BR" },
  }),
}));

vi.mock("../../../shared/components/SecureAvatar", () => ({
  SecureAvatar: ({ fallbackText }: { fallbackText?: string }) => (
    <div data-testid="avatar">{fallbackText}</div>
  ),
}));

describe("SessionSummarySection", () => {
  const onToggleSort = vi.fn<(by: "goals" | "assists") => void>();

  const mockStandings: StandingRow[] = [
    {
      teamId: "t4",
      name: "Time 4",
      wins: 4,
      draws: 0,
      losses: 1,
      goalsFor: 7,
      goalsAgainst: 3,
      goalDifference: 4,
    },
    {
      teamId: "t2",
      name: "Time 2",
      wins: 3,
      draws: 0,
      losses: 2,
      goalsFor: 7,
      goalsAgainst: 6,
      goalDifference: 1,
    },
  ];

  const mockStats: PlayerStatRow[] = [
    {
      playerId: "p1",
      userId: "u1",
      name: "Bruno",
      goals: 3,
      assists: 1,
      ownGoals: 0,
      matchesPlayed: 5,
    },
    {
      playerId: "p2",
      userId: "u2",
      name: "Mateus Barbosa",
      goals: 1,
      assists: 2,
      ownGoals: 0,
      matchesPlayed: 5,
    },
    {
      playerId: "p3",
      userId: "u3",
      name: "MATHEUS ALBUQUERQUE GAMEIRO DE MOURA",
      goals: 0,
      assists: 2,
      ownGoals: 0,
      matchesPlayed: 5,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders unified podium and puts the team table before the player table", () => {
    render(
      <ThemeContextProvider>
        <SessionSummarySection
          standings={mockStandings}
          playerStats={mockStats}
          onToggleSort={onToggleSort}
          showHighlights={true}
        />
      </ThemeContextProvider>,
    );

    expect(screen.getByTestId("session-podium-highlights")).toBeInTheDocument();
    expect(screen.getByText("Bruno")).toBeInTheDocument();

    const tabs = screen.getAllByTestId(/^summary-tab-/);
    expect(tabs).toHaveLength(2);
    expect(tabs[0]).toHaveAttribute("data-testid", "summary-tab-standings");
    expect(tabs[0]).toHaveAttribute("aria-pressed", "true");
    expect(tabs[1]).toHaveAttribute("data-testid", "summary-tab-stats");
    expect(tabs[1]).toHaveAttribute("aria-pressed", "false");

    // Standings table is visible by default
    expect(screen.getByTestId("standings-table")).toBeInTheDocument();
    expect(screen.queryByTestId("player-stats-table")).not.toBeInTheDocument();
  });

  it("switches to the player table and renders long player names with G+A", () => {
    render(
      <ThemeContextProvider>
        <SessionSummarySection
          standings={mockStandings}
          playerStats={mockStats}
          onToggleSort={onToggleSort}
          showHighlights={false}
        />
      </ThemeContextProvider>,
    );

    expect(
      screen.queryByTestId("session-podium-highlights"),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("summary-tab-stats"));

    expect(screen.getByTestId("player-stats-table")).toBeInTheDocument();
    expect(
      screen.getByText("MATHEUS ALBUQUERQUE GAMEIRO DE MOURA"),
    ).toBeInTheDocument();
    expect(screen.getByText("G+A")).toBeInTheDocument();
  });
});
