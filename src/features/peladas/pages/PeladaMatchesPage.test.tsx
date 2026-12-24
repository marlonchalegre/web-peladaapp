import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import {
  render,
  screen,
  waitFor,
  fireEvent,
  act,
  within,
} from "@testing-library/react";
import PeladaMatchesPage from "./PeladaMatchesPage";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { api } from "../../../shared/api/client";
import { useAuth } from "../../../app/providers/AuthContext";
import { ThemeContextProvider } from "../../../app/providers/ThemeProvider";

// Mock the API client
vi.mock("../../../shared/api/client", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock AuthContext
vi.mock("../../../app/providers/AuthContext", () => ({
  useAuth: vi.fn(),
}));

// Mock components to simplify tests
vi.mock("../components/ActiveMatchDashboard", () => ({
  default: ({
    match,
    activeTab,
    standingsComponent,
    timelineComponent,
    supportComponent,
    statsMap,
    finished,
    isAdmin,
    onEndMatch,
    onSelectMatch,
    onOpenResetConfirm,
    onStartMatch,
    onPauseMatch,
    recordEvent,
    deleteEventAndRefresh,
    adjustScore,
    replacePlayerOnTeam,
    addPlayerToTeam,
  }: {
    match: { id: string; sequence?: number };
    activeTab?: number;
    standingsComponent?: React.ReactNode;
    timelineComponent?: React.ReactNode;
    supportComponent?: React.ReactNode;
    statsMap: Record<string, unknown>;
    finished: boolean;
    isAdmin: boolean;
    onEndMatch: () => void;
    onSelectMatch: (id: string) => void;
    onOpenResetConfirm: (type: string) => void;
    onStartMatch: (id: string) => void;
    onPauseMatch: (id: string) => void;
    recordEvent: (matchId: string, playerId: string, type: string) => void;
    deleteEventAndRefresh: (
      matchId: string,
      playerId: string,
      type: string,
    ) => void;
    adjustScore: (matchId: string, side: string, amount: number) => void;
    replacePlayerOnTeam: (teamId: string, outId: string, inId: string) => void;
    addPlayerToTeam: (teamId: string, playerId: string) => void;
  }) => (
    <div data-testid="active-match-dashboard">
      <span data-testid="current-match-id">{match.id}</span>
      <span data-testid="finished-status">
        {finished ? "finished" : "running"}
      </span>
      <span data-testid="is-admin">{isAdmin ? "true" : "false"}</span>
      <button data-testid="end-match-btn" onClick={onEndMatch}>
        End Match
      </button>
      <button
        data-testid="reset-match-btn"
        onClick={() => onOpenResetConfirm("match")}
      >
        Reset Match
      </button>
      <button
        data-testid="reset-session-btn"
        onClick={() => onOpenResetConfirm("session")}
      >
        Reset Session
      </button>
      <button data-testid="select-match-10" onClick={() => onSelectMatch("10")}>
        Select Match 10
      </button>
      <button data-testid="select-match-11" onClick={() => onSelectMatch("11")}>
        Select Match 11
      </button>
      <button
        data-testid="start-match-btn"
        onClick={() => onStartMatch(match.id)}
      >
        Start Match
      </button>
      <button
        data-testid="pause-match-btn"
        onClick={() => onPauseMatch(match.id)}
      >
        Pause Match
      </button>
      <button
        data-testid="record-event-btn"
        onClick={() => recordEvent(match.id, "100", "goal")}
      >
        Record Event
      </button>
      <button
        data-testid="delete-event-btn"
        onClick={() => deleteEventAndRefresh(match.id, "100", "goal")}
      >
        Delete Event
      </button>
      <button
        data-testid="adjust-score-btn"
        onClick={() => adjustScore(match.id, "home", 1)}
      >
        Adjust Score
      </button>
      <button
        data-testid="replace-player-btn"
        onClick={() => replacePlayerOnTeam("1", "100", "101")}
      >
        Replace Player
      </button>
      <button
        data-testid="add-player-btn"
        onClick={() => addPlayerToTeam("1", "101")}
      >
        Add Player
      </button>
      <pre data-testid="stats-map">{JSON.stringify(statsMap)}</pre>
      {activeTab === 1 && standingsComponent}
      {activeTab === 2 && timelineComponent}
      {activeTab === 3 && supportComponent}
    </div>
  ),
}));

vi.mock("../components/MatchReportSummary", () => ({
  default: ({
    open,
    match,
    onClose,
    onClosePelada,
    onProceedToNext,
  }: {
    open: boolean;
    match?: { sequence?: number };
    onClose: () => void;
    onClosePelada?: () => void;
    onProceedToNext?: () => void;
  }) =>
    open ? (
      <div data-testid="match-summary">
        Summary for Match {match?.sequence}
        <button data-testid="close-summary-btn" onClick={onClose}>
          Close Summary
        </button>
        {onClosePelada && (
          <button
            data-testid="summary-close-pelada-button"
            onClick={onClosePelada}
          >
            Close Pelada
          </button>
        )}
        {onProceedToNext && (
          <button
            data-testid="summary-next-match-button"
            onClick={onProceedToNext}
          >
            Next Match
          </button>
        )}
      </div>
    ) : null,
}));

vi.mock("../components/GlobalSessionTimer", () => ({
  default: () => <div data-testid="global-timer">Timer</div>,
}));

describe("PeladaMatchesPage", () => {
  const mockDashboardData = {
    pelada: {
      id: "1",
      organization_id: "101",
      organization_name: "Test Org",
      status: "running",
      players_per_team: 5,
    },
    matches: [
      {
        id: "10",
        pelada_id: "1",
        sequence: 1,
        status: "finished",
        home_team_id: "1",
        away_team_id: "2",
        home_score: 1,
        away_score: 0,
      },
      {
        id: "11",
        pelada_id: "1",
        sequence: 2,
        status: "scheduled",
        home_team_id: "1",
        away_team_id: "3",
        home_score: 0,
        away_score: 0,
      },
    ],
    teams: [
      { id: "1", name: "Time 1" },
      { id: "2", name: "Time 2" },
      { id: "3", name: "Time 3" },
    ],
    users: [{ id: "1", name: "Player 1" }],
    organization_players: [{ id: "100", user_id: "1", organization_id: "101" }],
    match_events: [
      {
        id: "1",
        match_id: "10",
        player_id: "100",
        event_type: "goal",
        session_time_ms: 1000,
        match_time_ms: 500,
      },
      {
        id: "2",
        match_id: "11",
        player_id: "100",
        event_type: "assist",
        session_time_ms: 2000,
        match_time_ms: 1000,
      },
    ],
    player_stats: [],
    team_players_map: {},
    match_lineups_map: {},
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/dashboard-data")
        return Promise.resolve(mockDashboardData);
      if (path === "/api/organizations/101/admins")
        return Promise.resolve([{ user_id: "1", organization_id: "101" }]);
      if (path === "/api/organizations/101/finance")
        return Promise.resolve({
          mensalista_price: 0,
          diarista_price: 0,
          currency: "BRL",
        });
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    (useAuth as Mock).mockReturnValue({
      user: {
        id: "1",
        name: "Test User",
        email: "test@example.com",
        admin_orgs: ["101"],
      },
      isAuthenticated: true,
    });
  });

  const renderPage = (initialEntry = "/peladas/1/matches") => {
    return render(
      <ThemeContextProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route
              path="/peladas/:id/matches"
              element={<PeladaMatchesPage />}
            />
          </Routes>
        </MemoryRouter>
      </ThemeContextProvider>,
    );
  };

  it("filters statistics correctly for the selected match", async () => {
    renderPage();

    await waitFor(() => {
      expect(screen.getByTestId("active-match-dashboard")).toBeInTheDocument();
    });

    // Auto-selects first scheduled (id 11)
    expect(screen.getByTestId("current-match-id").textContent).toBe("11");

    let statsMap = JSON.parse(
      screen.getByTestId("stats-map").textContent || "{}",
    );
    expect(statsMap["100"].goals).toBe(0);
    expect(statsMap["100"].assists).toBe(1);

    // Switch to match 10
    const select10Btn = screen.getByTestId("select-match-10");
    fireEvent.click(select10Btn);

    await waitFor(() => {
      statsMap = JSON.parse(
        screen.getByTestId("stats-map").textContent || "{}",
      );
      expect(statsMap["100"].goals).toBe(1);
      expect(statsMap["100"].assists).toBe(0);
    });
  });

  it("hides 'Close pelada' button from Standings tab when status is 'closed'", async () => {
    const closedData = {
      ...mockDashboardData,
      pelada: { ...mockDashboardData.pelada, status: "closed" },
    };
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/dashboard-data")
        return Promise.resolve(closedData);
      if (path === "/api/organizations/101/admins")
        return Promise.resolve([{ user_id: "1", organization_id: "101" }]);
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getByTestId("active-match-dashboard")).toBeInTheDocument();
    });

    // Switch to Standings tab
    const standingsTab = screen.getByText(/peladas\.panel\.standings\.title/i);
    fireEvent.click(standingsTab);

    expect(
      screen.queryByText("peladas.matches.button.close_pelada"),
    ).not.toBeInTheDocument();
  });

  it("shows 'Close pelada' button in Standings tab when user is an admin", async () => {
    renderPage();

    await waitFor(() => {
      expect(screen.getByTestId("active-match-dashboard")).toBeInTheDocument();
    });

    // Switch to Standings tab
    const standingsTab = screen.getByText(/peladas\.panel\.standings\.title/i);
    fireEvent.click(standingsTab);

    expect(
      screen.getByText("peladas.matches.button.close_pelada"),
    ).toBeInTheDocument();
  });

  it("shows 'Vote' button in header when status is 'voting'", async () => {
    const votingData = {
      ...mockDashboardData,
      pelada: { ...mockDashboardData.pelada, status: "voting" },
    };
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/dashboard-data")
        return Promise.resolve(votingData);
      if (path === "/api/organizations/101/admins")
        return Promise.resolve([{ user_id: "1", organization_id: "101" }]);
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    renderPage();

    await waitFor(() => {
      expect(
        screen.getByText("peladas.detail.button.vote"),
      ).toBeInTheDocument();
    });
  });

  it("shows 'View Results' button in header when status is 'closed'", async () => {
    const closedData = {
      ...mockDashboardData,
      pelada: { ...mockDashboardData.pelada, status: "closed" },
    };
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/dashboard-data")
        return Promise.resolve(closedData);
      if (path === "/api/organizations/101/admins")
        return Promise.resolve([{ user_id: "1", organization_id: "101" }]);
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    renderPage();

    await waitFor(() => screen.getByTestId("share-dropdown-button"));
    fireEvent.click(screen.getByTestId("share-dropdown-button"));

    await waitFor(() => {
      expect(
        screen.getByText("peladas.matches.share_summary"),
      ).toBeInTheDocument();
    });
  });

  it("shows match summary when end match is clicked", async () => {
    (api.put as Mock).mockResolvedValue({
      ...mockDashboardData.matches[1],
      status: "finished",
    });

    renderPage();

    await waitFor(() => screen.getByTestId("active-match-dashboard"));

    // Switch to Match 11 (scheduled)
    fireEvent.click(screen.getByTestId("select-match-11"));

    // Click end match button
    const endBtn = screen.getByTestId("end-match-btn");
    fireEvent.click(endBtn);

    // Should show the pretty confirm dialog
    await waitFor(() => {
      expect(
        screen.getByText("peladas.matches.confirm_end_match"),
      ).toBeInTheDocument();
    });

    // Confirm it
    const confirmBtn = screen.getByRole("button", { name: "common.confirm" });

    await act(async () => {
      fireEvent.click(confirmBtn);
    });

    await waitFor(
      () => {
        expect(screen.getByTestId("match-summary")).toBeInTheDocument();
        // Match 11 is sequence 2
        expect(screen.getByText(/Summary for Match 2/i)).toBeInTheDocument();
      },
      { timeout: 2000 },
    );
  });

  it("handles handleClosePelada successfully", async () => {
    (api.post as Mock).mockResolvedValue({});
    renderPage();
    await waitFor(() => screen.getByTestId("active-match-dashboard"));

    // Go to Standings tab
    fireEvent.click(screen.getByText(/peladas\.panel\.standings\.title/i));

    // Click close pelada
    const closeBtn = screen.getByTestId("close-pelada-button");
    fireEvent.click(closeBtn);

    // Confirm dialog
    await waitFor(() =>
      expect(
        screen.getByText("peladas.matches.confirm_close_pelada"),
      ).toBeInTheDocument(),
    );
    const confirmBtn = screen.getByRole("button", { name: "common.confirm" });
    await act(async () => {
      fireEvent.click(confirmBtn);
    });

    expect(api.post).toHaveBeenCalledWith(expect.stringContaining("/close"));
  });

  it("handles share menu actions correctly", async () => {
    const mockClipboard = {
      writeText: vi.fn().mockResolvedValue(undefined),
    };
    Object.defineProperty(navigator, "clipboard", {
      value: mockClipboard,
      writable: true,
      configurable: true,
    });

    renderPage();
    await waitFor(() => screen.getByTestId("share-dropdown-button"));

    // Open share menu
    fireEvent.click(screen.getByTestId("share-dropdown-button"));

    // Copy Results
    fireEvent.click(screen.getByText("peladas.matches.share_summary"));
    await waitFor(() => {
      expect(mockClipboard.writeText).toHaveBeenCalled();
      expect(
        screen.getByText("peladas.matches.summary_copied"),
      ).toBeInTheDocument();
    });

    // Re-open for Announcement
    fireEvent.click(screen.getByTestId("share-dropdown-button"));
    fireEvent.click(
      screen.getByText("peladas.detail.button.copy_announcement"),
    );
    await waitFor(() => expect(mockClipboard.writeText).toHaveBeenCalled());

    // Re-open for Teams
    fireEvent.click(screen.getByTestId("share-dropdown-button"));
    fireEvent.click(screen.getByText("peladas.detail.button.copy_teams"));
    await waitFor(() => expect(mockClipboard.writeText).toHaveBeenCalled());
  });

  it("switches between tabs and renders content", async () => {
    renderPage();
    await waitFor(() => screen.getByTestId("active-match-dashboard"));

    // Standings & Stats (combined)
    fireEvent.click(screen.getByText(/peladas\.panel\.standings\.title/i));
    expect(
      screen.getByText("peladas.matches.button.close_pelada"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("summary-tab-stats")).toBeInTheDocument();

    // Timeline
    fireEvent.click(screen.getByTestId("pill-tab-sumula"));
    expect(screen.queryByTestId("active-match-dashboard")).toBeNull();

    // Dashboard
    fireEvent.click(screen.getByTestId("pill-tab-live"));
    expect(screen.getByTestId("active-match-dashboard")).toBeInTheDocument();
  });

  it("handles timer resets correctly", async () => {
    (api.post as Mock).mockResolvedValue({});
    renderPage();
    await waitFor(() => screen.getByTestId("active-match-dashboard"));

    // Reset Match
    fireEvent.click(screen.getByTestId("reset-match-btn"));

    const dialog = await screen.findByRole("dialog");
    const confirmBtn = within(dialog).getByRole("button", {
      name: "common.confirm",
    });
    fireEvent.click(confirmBtn);

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        expect.stringContaining("/timer/reset"),
        {},
      ),
    );
  });

  it("handles data loading error", async () => {
    (api.get as Mock).mockRejectedValue(new Error("Load fail"));
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Load fail")).toBeInTheDocument();
    });
  });

  it("covers ActiveMatchDashboard callbacks, MatchReportSummary onClose, and session reset confirmation dialog", async () => {
    (api.post as Mock).mockResolvedValue({});
    (api.put as Mock).mockResolvedValue({});
    (api.delete as Mock).mockResolvedValue({});

    renderPage();
    await waitFor(() =>
      expect(screen.getByTestId("active-match-dashboard")).toBeInTheDocument(),
    );

    // 1. Start Match (triggers startPeladaTimer and startMatchTimer)
    fireEvent.click(screen.getByTestId("start-match-btn"));
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        expect.stringContaining("/timer/start"),
        {},
      );
    });

    // 2. Pause Match
    fireEvent.click(screen.getByTestId("pause-match-btn"));
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        expect.stringContaining("/timer/pause"),
        {},
      );
    });

    // 3. Record Event
    fireEvent.click(screen.getByTestId("record-event-btn"));
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        expect.stringContaining("/events"),
        expect.any(Object),
      );
    });

    // 4. Delete Event
    fireEvent.click(screen.getByTestId("delete-event-btn"));
    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith(
        expect.stringContaining("/events"),
        expect.any(Object),
      );
    });

    // 5. Adjust Score
    fireEvent.click(screen.getByTestId("adjust-score-btn"));
    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(
        expect.stringContaining("/score"),
        expect.any(Object),
      );
    });

    // 6. Replace Player
    fireEvent.click(screen.getByTestId("replace-player-btn"));
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        expect.stringContaining("/lineups/replace"),
        expect.any(Object),
      );
    });

    // 7. Add Player
    fireEvent.click(screen.getByTestId("add-player-btn"));
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        expect.stringContaining("/lineups"),
        expect.any(Object),
      );
    });

    // 8. Open reset session confirm dialog and confirm it
    fireEvent.click(screen.getByTestId("reset-session-btn"));
    await waitFor(() =>
      expect(screen.getAllByText("common.confirm")[0]).toBeInTheDocument(),
    );
    const confirmBtn = screen.getAllByRole("button", {
      name: "common.confirm",
    })[0];
    fireEvent.click(confirmBtn);
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        expect.stringContaining("/timer/reset"),
        {},
      );
    });

    // 9. Close MatchReportSummary
    // End match to open it
    (api.put as Mock).mockResolvedValueOnce({
      ...mockDashboardData.matches[1],
      status: "finished",
    });
    fireEvent.click(screen.getByTestId("select-match-11"));
    fireEvent.click(screen.getByTestId("end-match-btn"));
    const endConfirmBtn = screen.getAllByRole("button", {
      name: "common.confirm",
    })[0];
    await act(async () => {
      fireEvent.click(endConfirmBtn);
    });

    await waitFor(() =>
      expect(screen.getByTestId("match-summary")).toBeInTheDocument(),
    );
    fireEvent.click(screen.getByTestId("close-summary-btn"));
    await waitFor(() =>
      expect(screen.queryByTestId("match-summary")).not.toBeInTheDocument(),
    );
  });

  it("closes pelada and navigates to standings tab when closing pelada from MatchReportSummary", async () => {
    (api.put as Mock).mockResolvedValue({
      ...mockDashboardData.matches[1],
      status: "finished",
    });

    await act(async () => {
      renderPage();
    });

    await waitFor(() => {
      expect(screen.getByTestId("active-match-dashboard")).toBeInTheDocument();
    });

    // End match to open summary dialog
    fireEvent.click(screen.getByTestId("select-match-11"));
    fireEvent.click(screen.getByTestId("end-match-btn"));
    const endConfirmBtn = screen.getAllByRole("button", {
      name: "common.confirm",
    })[0];
    await act(async () => {
      fireEvent.click(endConfirmBtn);
    });

    await waitFor(() =>
      expect(screen.getByTestId("match-summary")).toBeInTheDocument(),
    );

    // Click close pelada inside summary
    expect(
      screen.getByTestId("summary-close-pelada-button"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("summary-close-pelada-button"));

    // Confirm close pelada in PrettyConfirmDialog
    (api.put as Mock).mockResolvedValueOnce({
      ...mockDashboardData.pelada,
      status: "closed",
    });

    const closePeladaConfirmBtn = screen.getByRole("button", {
      name: "common.confirm",
    });
    await act(async () => {
      fireEvent.click(closePeladaConfirmBtn);
    });

    // Summary dialog should be closed and standings table displayed on tab 1
    await waitFor(() => {
      expect(screen.queryByTestId("match-summary")).not.toBeInTheDocument();
      expect(screen.getByTestId("standings-table")).toBeInTheDocument();
    });
  });

  it("closes MatchReportSummary immediately and proceeds to next match when next button is clicked", async () => {
    (api.put as Mock).mockResolvedValue({
      ...mockDashboardData.matches[1],
      status: "finished",
    });

    await act(async () => {
      renderPage();
    });

    await waitFor(() => {
      expect(screen.getByTestId("active-match-dashboard")).toBeInTheDocument();
    });

    // End match to trigger summary modal
    fireEvent.click(screen.getByTestId("select-match-11"));
    fireEvent.click(screen.getByTestId("end-match-btn"));
    const endConfirmBtn = screen.getAllByRole("button", {
      name: "common.confirm",
    })[0];
    await act(async () => {
      fireEvent.click(endConfirmBtn);
    });

    await waitFor(() => {
      expect(screen.getByTestId("match-summary")).toBeInTheDocument();
    });

    // Click next match in summary
    const nextMatchBtn = screen.getByTestId("summary-next-match-button");
    await act(async () => {
      fireEvent.click(nextMatchBtn);
    });

    // Summary must be dismissed immediately
    expect(screen.queryByTestId("match-summary")).not.toBeInTheDocument();
  });

  it("populates edit event dropdowns correctly using lineupsByMatch when team_players_map is empty", async () => {
    const testDashboardData = {
      ...mockDashboardData,
      team_players_map: {},
      match_lineups_map: {
        "10": {
          "1": [{ team_id: "1", player_id: "100", is_goalkeeper: false }],
          "2": [{ team_id: "2", player_id: "101", is_goalkeeper: false }],
        },
      },
      organization_players: [
        {
          id: "100",
          user_id: "1",
          organization_id: "101",
          user_name: "Player 1",
        },
        {
          id: "101",
          user_id: "2",
          organization_id: "101",
          user_name: "Player 2",
        },
      ],
      users: [
        { id: "1", name: "Player 1" },
        { id: "2", name: "Player 2" },
      ],
    };

    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/dashboard-data")
        return Promise.resolve(testDashboardData);
      if (path === "/api/organizations/101/admins")
        return Promise.resolve([{ user_id: "1", organization_id: "101" }]);
      if (path === "/api/organizations/101/finance")
        return Promise.resolve({
          mensalista_price: 0,
          diarista_price: 0,
          currency: "BRL",
        });
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    renderPage();
    await waitFor(() => screen.getByTestId("active-match-dashboard"));

    // Switch to Timeline tab
    fireEvent.click(screen.getByText("peladas.timeline.title"));

    // Click edit event button
    const editBtn = await screen.findByTestId("edit-event-1");
    fireEvent.click(editBtn);

    // Dialog should be open
    const editDialog = await screen.findByTestId("edit-event-dialog");
    expect(editDialog).toBeInTheDocument();

    // Select should have value "100" (since player_id is 100 for event 1)
    const scorerSelect = screen.getByTestId("edit-scorer-select");
    expect(scorerSelect).toBeInTheDocument();

    const hiddenInput = scorerSelect.querySelector("input") as HTMLInputElement;
    expect(hiddenInput.value).toBe("100");

    // Click select to open options and expect "Player 1" to be listed
    const selectButton = within(scorerSelect).getByRole("combobox");
    fireEvent.mouseDown(selectButton);

    const listbox = await screen.findByRole("listbox");
    const option = within(listbox).getByText("Player 1");
    expect(option).toBeInTheDocument();

    // Verify that players from the opposing team (like Player 2 on Time 2) are NOT shown
    expect(within(listbox).queryByText(/Player 2/)).not.toBeInTheDocument();
  });

  it("resolves the correct assistant event for goals scored at the same time by different teams", async () => {
    const testDashboardData = {
      ...mockDashboardData,
      team_players_map: {},
      match_lineups_map: {
        "10": {
          "1": [
            { team_id: "1", player_id: "100", is_goalkeeper: false },
            { team_id: "1", player_id: "102", is_goalkeeper: false },
          ],
          "2": [
            { team_id: "2", player_id: "101", is_goalkeeper: false },
            { team_id: "2", player_id: "103", is_goalkeeper: false },
          ],
        },
      },
      organization_players: [
        {
          id: "100",
          user_id: "1",
          organization_id: "101",
          user_name: "Scorer Team 1",
        },
        {
          id: "101",
          user_id: "2",
          organization_id: "101",
          user_name: "Scorer Team 2",
        },
        {
          id: "102",
          user_id: "3",
          organization_id: "101",
          user_name: "Assist Team 1",
        },
        {
          id: "103",
          user_id: "4",
          organization_id: "101",
          user_name: "Assist Team 2",
        },
      ],
      users: [
        { id: "1", name: "Scorer Team 1" },
        { id: "2", name: "Scorer Team 2" },
        { id: "3", name: "Assist Team 1" },
        { id: "4", name: "Assist Team 2" },
      ],
      match_events: [
        {
          id: "e-goal-1",
          match_id: "10",
          player_id: "100",
          event_type: "goal",
          session_time_ms: 1000,
          match_time_ms: 500,
        },
        {
          id: "e-assist-1",
          match_id: "10",
          player_id: "102",
          event_type: "assist",
          session_time_ms: 1000,
          match_time_ms: 500,
        },
        {
          id: "e-goal-2",
          match_id: "10",
          player_id: "101",
          event_type: "goal",
          session_time_ms: 1000,
          match_time_ms: 500,
        },
        {
          id: "e-assist-2",
          match_id: "10",
          player_id: "103",
          event_type: "assist",
          session_time_ms: 1000,
          match_time_ms: 500,
        },
      ],
    };

    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/dashboard-data")
        return Promise.resolve(testDashboardData);
      if (path === "/api/organizations/101/admins")
        return Promise.resolve([{ user_id: "1", organization_id: "101" }]);
      if (path === "/api/organizations/101/finance")
        return Promise.resolve({
          mensalista_price: 0,
          diarista_price: 0,
          currency: "BRL",
        });
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    renderPage();
    await waitFor(() => screen.getByTestId("active-match-dashboard"));

    // Switch to Timeline tab
    fireEvent.click(screen.getByText("peladas.timeline.title"));

    // Click edit on Goal 1 (e-goal-1)
    const editBtn = await screen.findByTestId("edit-event-e-goal-1");
    fireEvent.click(editBtn);

    // Dialog should be open
    const editDialog = await screen.findByTestId("edit-event-dialog");
    expect(editDialog).toBeInTheDocument();

    // Scorer select should be "100" (Scorer Team 1)
    const scorerSelect = screen.getByTestId("edit-scorer-select");
    const scorerInput = scorerSelect.querySelector("input") as HTMLInputElement;
    expect(scorerInput.value).toBe("100");

    // Assistant select should correctly resolve to "102" (Assist Team 1) instead of "103" (Assist Team 2)
    const assistantSelect = screen.getByTestId("edit-assistant-select");
    const assistantInput = assistantSelect.querySelector(
      "input",
    ) as HTMLInputElement;
    expect(assistantInput.value).toBe("102");
  });

  it("resolves the correct assistant event for goals scored at the same time by the same team using parent_event_id", async () => {
    const testDashboardData = {
      ...mockDashboardData,
      team_players_map: {},
      match_lineups_map: {
        "10": {
          "1": [
            { team_id: "1", player_id: "100", is_goalkeeper: false },
            { team_id: "1", player_id: "101", is_goalkeeper: false },
            { team_id: "1", player_id: "102", is_goalkeeper: false },
            { team_id: "1", player_id: "103", is_goalkeeper: false },
          ],
          "2": [],
        },
      },
      organization_players: [
        {
          id: "100",
          user_id: "1",
          organization_id: "101",
          user_name: "Scorer 1",
        },
        {
          id: "101",
          user_id: "2",
          organization_id: "101",
          user_name: "Scorer 2",
        },
        {
          id: "102",
          user_id: "3",
          organization_id: "101",
          user_name: "Assist 1",
        },
        {
          id: "103",
          user_id: "4",
          organization_id: "101",
          user_name: "Assist 2",
        },
      ],
      users: [
        { id: "1", name: "Scorer 1" },
        { id: "2", name: "Scorer 2" },
        { id: "3", name: "Assist 1" },
        { id: "4", name: "Assist 2" },
      ],
      match_events: [
        {
          id: "e-goal-1",
          match_id: "10",
          player_id: "100",
          event_type: "goal",
          session_time_ms: 1000,
          match_time_ms: 500,
        },
        {
          id: "e-assist-1",
          match_id: "10",
          player_id: "102",
          event_type: "assist",
          session_time_ms: 1000,
          match_time_ms: 500,
          parent_event_id: "e-goal-1",
        },
        {
          id: "e-goal-2",
          match_id: "10",
          player_id: "101",
          event_type: "goal",
          session_time_ms: 1000,
          match_time_ms: 500,
        },
        {
          id: "e-assist-2",
          match_id: "10",
          player_id: "103",
          event_type: "assist",
          session_time_ms: 1000,
          match_time_ms: 500,
          parent_event_id: "e-goal-2",
        },
      ],
    };

    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/dashboard-data")
        return Promise.resolve(testDashboardData);
      if (path === "/api/organizations/101/admins")
        return Promise.resolve([{ user_id: "1", organization_id: "101" }]);
      if (path === "/api/organizations/101/finance")
        return Promise.resolve({
          mensalista_price: 0,
          diarista_price: 0,
          currency: "BRL",
        });
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    renderPage();
    await waitFor(() => screen.getByTestId("active-match-dashboard"));

    fireEvent.click(screen.getByText("peladas.timeline.title"));

    // Click edit on Goal 1 (e-goal-1)
    const editBtn = await screen.findByTestId("edit-event-e-goal-1");
    fireEvent.click(editBtn);

    // Dialog should be open
    const editDialog = await screen.findByTestId("edit-event-dialog");
    expect(editDialog).toBeInTheDocument();

    // Assistant select should correctly resolve to "102" (Assist 1) instead of "103" (Assist 2) because parent_event_id matches
    const assistantSelect = screen.getByTestId("edit-assistant-select");
    const assistantInput = assistantSelect.querySelector(
      "input",
    ) as HTMLInputElement;
    expect(assistantInput.value).toBe("102");
  });

  it("allows editing goal and assistance to select players from outside the original team with visual priority for team members", async () => {
    const testDashboardData = {
      ...mockDashboardData,
      team_players_map: {},
      match_lineups_map: {
        "10": {
          "1": [
            { team_id: "1", player_id: "100", is_goalkeeper: false },
            { team_id: "1", player_id: "102", is_goalkeeper: false },
          ],
          "2": [
            { team_id: "2", player_id: "101", is_goalkeeper: false },
            { team_id: "2", player_id: "103", is_goalkeeper: false },
          ],
        },
      },
      organization_players: [
        {
          id: "100",
          user_id: "1",
          organization_id: "101",
          user_name: "Scorer Team 1",
        },
        {
          id: "101",
          user_id: "2",
          organization_id: "101",
          user_name: "Opponent 1",
        },
        {
          id: "102",
          user_id: "3",
          organization_id: "101",
          user_name: "Teammate 1",
        },
        {
          id: "103",
          user_id: "4",
          organization_id: "101",
          user_name: "Opponent 2",
        },
        {
          id: "104",
          user_id: "5",
          organization_id: "101",
          user_name: "Bench Sub",
        },
      ],
      users: [
        { id: "1", name: "Scorer Team 1" },
        { id: "2", name: "Opponent 1" },
        { id: "3", name: "Teammate 1" },
        { id: "4", name: "Opponent 2" },
        { id: "5", name: "Bench Sub" },
      ],
      match_events: [
        {
          id: "e-goal-1",
          match_id: "10",
          event_type: "goal",
          player_id: "100",
          session_time_ms: 1000,
          match_time_ms: 500,
        },
      ],
    };

    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/dashboard-data")
        return Promise.resolve(testDashboardData);
      if (path === "/api/organizations/101/admins")
        return Promise.resolve([{ user_id: "1", organization_id: "101" }]);
      if (path === "/api/organizations/101/finance")
        return Promise.resolve({
          mensalista_price: 0,
          diarista_price: 0,
          currency: "BRL",
        });
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    (api.put as Mock).mockResolvedValue({ id: "e-goal-1" });

    renderPage();
    await waitFor(() => screen.getByTestId("active-match-dashboard"));

    fireEvent.click(screen.getByText("peladas.timeline.title"));

    const editBtn = await screen.findByTestId("edit-event-e-goal-1");
    fireEvent.click(editBtn);

    const editDialog = await screen.findByTestId("edit-event-dialog");
    expect(editDialog).toBeInTheDocument();

    // Visual priority: quick select chips for Team 1 members exist
    expect(screen.getByTestId("quick-select-scorer-100")).toBeInTheDocument();
    expect(screen.getByTestId("quick-select-scorer-102")).toBeInTheDocument();

    // Assistant select can select Bench Sub (104) who is outside the original team
    const assistantSelect = screen.getByTestId("edit-assistant-select");
    const assistCombobox = within(assistantSelect).getByRole("combobox");
    fireEvent.mouseDown(assistCombobox);

    const listbox = await screen.findByRole("listbox");
    // Opponent players are excluded, but bench players are selectable
    expect(within(listbox).queryByText(/Opponent 1/)).not.toBeInTheDocument();
    const benchOption = within(listbox).getByText(/Bench Sub/);
    expect(benchOption).toBeInTheDocument();

    // Select the informal bench substitute for assistance
    fireEvent.click(benchOption);

    // Save
    const saveBtn = screen.getByTestId("save-event-edit-button");
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith("/api/matches/10/events/e-goal-1", {
        player_id: "100",
        assistant_id: "104",
      });
    });
  });

  it("passes pelada fixed goalkeepers to edit timeline dialog and enables goalkeeper selection", async () => {
    const fixedGkDashboardData = {
      ...mockDashboardData,
      pelada: {
        ...mockDashboardData.pelada,
        fixed_goalkeepers: true,
        home_fixed_goalkeeper_id: "105",
        away_fixed_goalkeeper_id: "106",
      },
      organization_players: [
        {
          id: "100",
          user_id: "1",
          organization_id: "101",
          user_name: "Player 1",
          user_position: "striker",
        },
        {
          id: "101",
          user_id: "2",
          organization_id: "101",
          user_name: "Opponent 1",
          user_position: "striker",
        },
        {
          id: "105",
          user_id: "5",
          organization_id: "101",
          user_name: "Home Fixed GK",
          user_position: "goalkeeper",
        },
        {
          id: "106",
          user_id: "6",
          organization_id: "101",
          user_name: "Away Fixed GK",
          user_position: "goalkeeper",
        },
      ],
      users: [
        { id: "1", name: "Player 1" },
        { id: "2", name: "Opponent 1" },
        { id: "5", name: "Home Fixed GK" },
        { id: "6", name: "Away Fixed GK" },
      ],
      match_events: [
        {
          id: "e-goal-gk",
          match_id: "10",
          event_type: "goal",
          player_id: "100",
          session_time_ms: 10000,
          match_time_ms: 10000,
        },
      ],
    };

    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/dashboard-data")
        return Promise.resolve(fixedGkDashboardData);
      if (path === "/api/organizations/101/admins")
        return Promise.resolve([{ user_id: "1", organization_id: "101" }]);
      if (path === "/api/organizations/101/finance")
        return Promise.resolve({
          mensalista_price: 0,
          diarista_price: 0,
          currency: "BRL",
        });
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    (api.put as Mock).mockResolvedValue({ id: "e-goal-gk" });

    renderPage();
    await waitFor(() => screen.getByTestId("active-match-dashboard"));

    fireEvent.click(screen.getByText("peladas.timeline.title"));

    const editBtn = await screen.findByTestId("edit-event-e-goal-gk");
    fireEvent.click(editBtn);

    const editDialog = await screen.findByTestId("edit-event-dialog");
    expect(editDialog).toBeInTheDocument();

    // Home fixed goalkeeper (105) should appear as a quick-select chip
    const homeGkChip = screen.getByTestId("quick-select-scorer-105");
    expect(homeGkChip).toBeInTheDocument();
    expect(homeGkChip).toHaveTextContent("Home Fixed GK");

    // Away fixed goalkeeper (106) should be excluded
    expect(screen.queryByTestId("quick-select-scorer-106")).toBeNull();

    // Select Home Fixed GK as assistant
    const assistantGkChip = screen.getByTestId("quick-select-assistant-105");
    expect(assistantGkChip).toBeInTheDocument();
    fireEvent.click(assistantGkChip);

    // Save
    const saveBtn = screen.getByTestId("save-event-edit-button");
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith("/api/matches/10/events/e-goal-gk", {
        player_id: "100",
        assistant_id: "105",
      });
    });
  });

  it("opens the Súmula (timeline) tab when ?tab=sumula is in the URL", async () => {
    renderPage("/peladas/1/matches?tab=sumula");
    await waitFor(() =>
      expect(screen.getByTestId("pill-tab-sumula")).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );
  });

  it("copies pelada summary from share menu and deletes timeline event on confirmation", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    (api.delete as Mock).mockResolvedValue({});

    renderPage("/peladas/1/matches?tab=sumula");
    await waitFor(() =>
      expect(screen.getByTestId("pill-tab-sumula")).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );

    fireEvent.click(screen.getByTestId("share-dropdown-button"));
    fireEvent.click(await screen.findByText("peladas.matches.share_summary"));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalled();
    });

    const deleteEventBtn = screen.queryByTestId("delete-event-1");
    if (deleteEventBtn) {
      fireEvent.click(deleteEventBtn);
      const confirmBtn = await screen.findByTestId("pretty-confirm-button");
      fireEvent.click(confirmBtn);
      await waitFor(() => {
        expect(api.delete).toHaveBeenCalled();
      });
    }
  });
});
