import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import PlayerStatsPanel, { type PlayerStatRow } from "./PlayerStatsPanel";
import { ThemeContextProvider } from "../../../app/providers/ThemeProvider";

// Mock i18next
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "pt-BR" },
  }),
}));

// Mock SecureAvatar to avoid network requests or complex image renderings
vi.mock("../../../shared/components/SecureAvatar", () => ({
  SecureAvatar: ({ fallbackText }: { fallbackText?: string }) => (
    <div data-testid="avatar">{fallbackText}</div>
  ),
}));

describe("PlayerStatsPanel", () => {
  let mockStats: PlayerStatRow[];
  const onToggleSort = vi.fn<(by: "goals" | "assists") => void>();

  beforeEach(() => {
    vi.clearAllMocks();
    mockStats = [
      {
        playerId: "p1",
        userId: "u1",
        name: "Alice",
        goals: 3,
        assists: 1,
        ownGoals: 0,
        matchesPlayed: 4,
      },
      {
        playerId: "p2",
        userId: "u2",
        name: "Bob",
        goals: 3,
        assists: 5,
        ownGoals: 1,
        matchesPlayed: 4,
      },
      {
        playerId: "p3",
        userId: "u3",
        name: "Charlie",
        goals: 0,
        assists: 0,
        ownGoals: 0,
        matchesPlayed: 2,
      },
    ];
  });

  const renderComponent = (props = {}) => {
    return render(
      <ThemeContextProvider>
        <PlayerStatsPanel
          playerStats={mockStats}
          onToggleSort={onToggleSort}
          {...props}
        />
      </ThemeContextProvider>,
    );
  };

  it("renders player stats in the table", () => {
    renderComponent();

    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("Charlie")).toBeInTheDocument();

    // Alice stats in table
    expect(screen.getAllByText("3")).toHaveLength(2); // Alice goals & Bob goals
    expect(screen.getAllByText("5").length).toBeGreaterThan(0); // Bob assists
    expect(screen.getAllByText("1").length).toBeGreaterThan(0); // Bob ownGoals
  });

  it("triggers onToggleSort when goals or assists headers are clicked", () => {
    renderComponent();

    const sortButtons = screen.getAllByTestId("SwapVertIcon");
    expect(sortButtons).toHaveLength(2);

    // Click sort goals
    fireEvent.click(sortButtons[0]);
    expect(onToggleSort).toHaveBeenCalledWith("goals");

    // Click sort assists
    fireEvent.click(sortButtons[1]);
    expect(onToggleSort).toHaveBeenCalledWith("assists");
  });

  it("adds up goals and assists of each player", () => {
    renderComponent();

    const bob = screen.getByText("Bob").closest("tr")!;
    expect(within(bob).getByText("8")).toBeInTheDocument();
  });
});
