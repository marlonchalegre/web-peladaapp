import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ScheduleBuilderPage from "./ScheduleBuilderPage";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { api } from "../../../shared/api/client";

// Mock the API client
vi.mock("../../../shared/api/client", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

// Mock AuthContext
vi.mock("../../../app/providers/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "1", name: "Test User" },
    isAuthenticated: true,
  }),
}));

describe("ScheduleBuilderPage", () => {
  const mockFullDetails = {
    pelada: { id: "1", organization_id: "101", status: "open" },
    teams: [
      { id: "10", name: "Time A" },
      { id: "11", name: "Time B" },
    ],
  };

  const mockPreview = {
    matches: [{ home: "10", away: "11" }],
    template_matches: [{ home: "10", away: "11" }],
    random_matches: [{ home: "11", away: "10" }],
    is_from_format: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders configuration and initial matches", async () => {
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/full-details")
        return Promise.resolve(mockFullDetails);
      if (path.includes("/schedule/preview"))
        return Promise.resolve(mockPreview);
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getAllByText("peladas.wizard.next_schedule").length,
      ).toBeGreaterThan(0);
      expect(
        screen.getByText("peladas.detail.schedule.planned_matches"),
      ).toBeInTheDocument();
      expect(screen.getByDisplayValue("10")).toBeInTheDocument(); // Home select
      expect(screen.getByDisplayValue("11")).toBeInTheDocument(); // Away select
    });
  });

  it("shows warning when less than 2 teams exist", async () => {
    const detailsNoTeams = { ...mockFullDetails, teams: [] };
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/full-details")
        return Promise.resolve(detailsNoTeams);
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText("peladas.detail.schedule.warning.not_enough_teams"),
      ).toBeInTheDocument();
    });
  });

  it("removes matches from the schedule", async () => {
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/full-details")
        return Promise.resolve(mockFullDetails);
      if (path.includes("/schedule/preview"))
        return Promise.resolve({
          matches: [
            { home: "10", away: "11" },
            { home: "11", away: "10" },
          ],
        });
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getAllByTestId("DeleteOutlinedIcon")).toHaveLength(2);
    });

    // Remove match (last one)
    const deleteButtons = screen.getAllByTestId("DeleteOutlinedIcon");
    fireEvent.click(deleteButtons[1].parentElement!);

    await waitFor(() => {
      expect(screen.getAllByTestId("DeleteOutlinedIcon")).toHaveLength(1);
    });
  });

  it("disables save button when match has same team for home and away", async () => {
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/full-details")
        return Promise.resolve(mockFullDetails);
      if (path.includes("/schedule/preview"))
        return Promise.resolve(mockPreview);
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => screen.getAllByRole("combobox"));

    // Change away team to be same as home (Team A = 10)
    const selects = screen.getAllByRole("combobox");
    // selects[0] is matchesPerTeam, selects[1] is home, selects[2] is away
    fireEvent.mouseDown(selects[2]);
    const options = screen.getAllByRole("option");
    // option[0] is Time A (id 10), option[1] is Time B (id 11)
    fireEvent.click(options[0]);

    await waitFor(() => {
      const saveButton = screen.getByTestId("save-schedule-button");
      expect(saveButton).toBeDisabled();
    });
  });

  it("saves schedule and redirects", async () => {
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/full-details")
        return Promise.resolve(mockFullDetails);
      if (path.includes("/schedule/preview"))
        return Promise.resolve(mockPreview);
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    (api.post as Mock).mockResolvedValue({ status: "success" });

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
          <Route path="/peladas/1" element={<div>Pelada Detail Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => screen.getByTestId("save-schedule-button"));
    fireEvent.click(screen.getByTestId("save-schedule-button"));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        "/api/peladas/1/schedule",
        expect.any(Object),
      );
      expect(screen.getByText("Pelada Detail Page")).toBeInTheDocument();
    });
  });

  it("loads and displays an existing saved schedule plan if has_schedule_plan is true", async () => {
    const mockFullDetailsWithPlan = {
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        has_schedule_plan: true,
      },
      teams: [
        { id: "10", name: "Time A" },
        { id: "11", name: "Time B" },
      ],
    };

    const mockSavedPlan = [
      { home: "11", away: "10", sequence: 1 },
      { home: "10", away: "11", sequence: 2 },
    ];

    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/full-details")
        return Promise.resolve(mockFullDetailsWithPlan);
      if (path === "/api/peladas/1/schedule")
        return Promise.resolve(mockSavedPlan);
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith("/api/peladas/1/schedule");
      // MUI Select has hidden inputs containing the selected value
      expect(screen.getAllByDisplayValue("11").length).toBe(2);
      expect(screen.getAllByDisplayValue("10").length).toBe(2);
    });
  });

  it("shows championship bracket preview when pelada format is championship_semis_final", async () => {
    const fourTeamsDetails = {
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        format: "championship_semis_final",
      },
      teams: [
        { id: "10", name: "Time A" },
        { id: "11", name: "Time B" },
        { id: "12", name: "Time C" },
        { id: "13", name: "Time D" },
      ],
    };

    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/full-details")
        return Promise.resolve(fourTeamsDetails);
      if (path.includes("/schedule/preview"))
        return Promise.resolve(mockPreview);
      return Promise.reject(new Error(`Not found: ${path}`));
    });

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByTestId("championship-bracket-preview"),
      ).toBeInTheDocument();
    });
  });

  it("redirects non-admin users back to pelada detail", async () => {
    (api.get as Mock).mockResolvedValue({
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        is_admin: false,
      },
      teams: mockFullDetails.teams,
    });

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
          <Route
            path="/peladas/:id"
            element={<div>Redirected Pelada Detail</div>}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      await screen.findByText("Redirected Pelada Detail"),
    ).toBeInTheDocument();
  });

  it("handles winner_stays_on format with waiting teams and saves 1 match", async () => {
    (api.get as Mock).mockResolvedValue({
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        format: "winner_stays_on",
      },
      teams: [
        { id: "10", name: "Time A" },
        { id: "11", name: "Time B" },
        { id: "12", name: "Time C" },
      ],
    });
    (api.post as Mock).mockResolvedValue({});

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
          <Route
            path="/peladas/:id/summary"
            element={<div>Summary Page</div>}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Time C")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("wizard-next-to-summary"));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        "/api/peladas/1/schedule",
        expect.objectContaining({
          matches: [{ home: "10", away: "11", stage: "regular" }],
        }),
      );
      expect(screen.getByText("Summary Page")).toBeInTheDocument();
    });
  });

  it("shows error when initial load or save fails", async () => {
    (api.get as Mock).mockRejectedValueOnce(new Error("Network down"));

    const { unmount } = render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText("Network down")).toBeInTheDocument();
    unmount();

    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/full-details")
        return Promise.resolve(mockFullDetails);
      if (path.includes("/schedule/preview"))
        return Promise.resolve(mockPreview);
      return Promise.reject(new Error("Not found"));
    });
    (api.post as Mock).mockRejectedValueOnce(new Error("Save failed"));

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue("10")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId("save-schedule-button"));
    expect(await screen.findByText("Save failed")).toBeInTheDocument();
  });

  it("swaps, moves matches up/down, and refetches preview when matchesPerTeam changes", async () => {
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/full-details")
        return Promise.resolve(mockFullDetails);
      if (path.includes("/schedule/preview"))
        return Promise.resolve({
          matches: [
            { home: "10", away: "11" },
            { home: "11", away: "10" },
          ],
        });
      return Promise.reject(new Error("Not found"));
    });

    render(
      <MemoryRouter initialEntries={["/peladas/1/build-schedule"]}>
        <Routes>
          <Route
            path="/peladas/:id/build-schedule"
            element={<ScheduleBuilderPage />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("swap-button-0")).toBeInTheDocument();
    });

    // Swap match 0 (10 vs 11 -> 11 vs 10)
    fireEvent.click(screen.getByTestId("swap-button-0"));
    expect(screen.getAllByDisplayValue("11")).toHaveLength(2);

    // Move match 0 down and match 1 up
    const downBtns = screen.getAllByRole("button", {
      name: "peladas.detail.schedule.action.down",
    });
    fireEvent.click(downBtns[0]);
    const upBtns = screen.getAllByRole("button", {
      name: "peladas.detail.schedule.action.up",
    });
    fireEvent.click(upBtns[1]);

    // Update home team of match 0 via select
    const homeSelect0 = screen
      .getByTestId("home-select-0")
      .querySelector('[role="combobox"]')!;
    fireEvent.mouseDown(homeSelect0);
    const teamOptions = await screen.findAllByRole("option");
    fireEvent.click(teamOptions[0]);

    // Change matches per team select
    const select = screen
      .getByTestId("matches-per-team-select")
      .querySelector('[role="combobox"]')!;
    fireEvent.mouseDown(select);
    const options = await screen.findAllByRole("option");
    fireEvent.click(options[2]); // 3 matches per team

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith("/api/peladas/1/schedule/preview", {
        format: "round_robin",
        matches_per_team: 3,
      });
    });
  });
});
