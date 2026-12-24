import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import PeladaSummaryPage from "./PeladaSummaryPage";
import { api } from "../../../shared/api/client";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../../../shared/api/client", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockT = (key: string, defaultVal?: unknown) =>
  typeof defaultVal === "string" ? defaultVal : key;

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: mockT,
    i18n: { language: "pt-BR" },
  }),
}));

describe("PeladaSummaryPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders summary of format, teams, and matches and starts pelada on confirm", async () => {
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/full-details") {
        return Promise.resolve({
          pelada: {
            id: "1",
            organization_id: "101",
            status: "open",
            is_admin: true,
            has_schedule_plan: true,
            format: "championship_final",
            format_config: { matches_per_team: 2 },
          },
          teams: [
            { id: "t1", name: "Time 1", players: [] },
            { id: "t2", name: "Time 2", players: [] },
            { id: "t3", name: "Time 3", players: [] },
          ],
        });
      }
      if (path === "/api/peladas/1/schedule") {
        return Promise.resolve([
          { home: "t1", away: "t2", sequence: 1 },
          { home: "t3", away: "t1", sequence: 2 },
        ]);
      }
      return Promise.reject(new Error(`Unexpected: ${path}`));
    });
    (api.post as Mock).mockResolvedValue({ matches_created: 2 });

    render(
      <MemoryRouter initialEntries={["/peladas/1/summary"]}>
        <Routes>
          <Route path="/peladas/:id/summary" element={<PeladaSummaryPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("pelada-summary-card")).toBeInTheDocument(),
    );

    expect(
      screen.getByText("Campeonato: Fase de Grupos + Final"),
    ).toBeInTheDocument();
    expect(screen.getByText("Time 1 × Time 2")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("start-pelada-button"));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/api/peladas/1/begin", {
        matches_per_team: 2,
      });
      expect(mockNavigate).toHaveBeenCalledWith("/peladas/1/matches");
    });
  });

  it("disables start and shows warning when non-WSO pelada has no saved schedule plan", async () => {
    (api.get as Mock).mockResolvedValue({
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        is_admin: true,
        has_schedule_plan: false,
        format: "round_robin",
      },
      teams: [
        { id: "t1", name: "Time 1", players: [] },
        { id: "t2", name: "Time 2", players: [] },
      ],
    });

    render(
      <MemoryRouter initialEntries={["/peladas/1/summary"]}>
        <Routes>
          <Route path="/peladas/:id/summary" element={<PeladaSummaryPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("start-pelada-button")).toBeDisabled(),
    );
  });

  it("redirects non-admins, starts WSO pelada, and shows load/start errors", async () => {
    (api.get as Mock).mockResolvedValueOnce({
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        is_admin: false,
      },
      teams: [],
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={["/peladas/1/summary"]}>
        <Routes>
          <Route path="/peladas/:id/summary" element={<PeladaSummaryPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/peladas/1");
    });
    unmount();

    (api.get as Mock).mockResolvedValueOnce({
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        is_admin: true,
        has_schedule_plan: false,
        format: "winner_stays_on",
        format_config: {},
      },
      teams: [
        { id: "t1", name: "Time 1", players: [] },
        { id: "t2", name: "Time 2", players: [] },
      ],
    });
    (api.post as Mock).mockRejectedValueOnce(new Error("Start failed"));

    render(
      <MemoryRouter initialEntries={["/peladas/1/summary"]}>
        <Routes>
          <Route path="/peladas/:id/summary" element={<PeladaSummaryPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("start-pelada-button")).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByTestId("start-pelada-button"));
    expect(await screen.findByText("Start failed")).toBeInTheDocument();
  });
});
