import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import AttendanceListPage from "./AttendanceListPage";
import { ThemeContextProvider } from "../../../app/providers/ThemeProvider";
import { api } from "../../../shared/api/client";
import { clearFinanceCache } from "../../../shared/hooks/useOrganizationFinance";

vi.mock("../../../shared/api/client", () => ({
  api: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

vi.mock("../../../app/providers/AuthContext", () => ({
  useAuth: () => ({
    user: {
      id: "1",
      name: "Test User",
      email: "test@example.com",
      admin_orgs: [],
    },
    isAuthenticated: true,
  }),
}));

const player = (
  id: string,
  name: string,
  attendance_status: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  user_id: `u${id}`,
  attendance_status,
  user: { id: `u${id}`, name, username: `user${id}`, position: "Striker" },
  ...extra,
});

const squad = [
  player("10", "Confirmed Player", "confirmed", { member_type: "mensalista" }),
  player("11", "Waitlist Player", "waitlist", { member_type: "diarista" }),
  player("12", "Pending Player", "pending", { member_type: "diarista" }),
  player("13", "Declined Player", "declined", { member_type: "convidado" }),
];

const renderPage = async ({
  players = squad,
  isAdmin = false,
  transactions = [],
}: {
  players?: ReturnType<typeof player>[];
  isAdmin?: boolean;
  transactions?: Record<string, unknown>[];
} = {}) => {
  (api.get as Mock).mockImplementation((path: string) => {
    if (path === "/api/peladas/1/full-details")
      return Promise.resolve({
        pelada: {
          id: "1",
          organization_id: "101",
          organization_name: "Test Org",
          status: "attendance",
          is_admin: isAdmin,
        },
        available_players: players,
        pelada_transactions: transactions,
        teams: [],
        scores: {},
        attendance: [],
        users_map: {},
        org_players_map: {},
        voting_info: null,
      });
    if (path === "/api/organizations/101/admins") return Promise.resolve([]);
    if (path === "/api/organizations/101/finance")
      return Promise.resolve({ diarista_price: 25, currency: "BRL" });
    return Promise.reject(new Error(`Not found: ${path}`));
  });
  (api.post as Mock).mockResolvedValue(1);

  render(
    <MemoryRouter initialEntries={["/peladas/1/attendance"]}>
      <ThemeContextProvider>
        <Routes>
          <Route
            path="/peladas/:id/attendance"
            element={<AttendanceListPage />}
          />
        </Routes>
      </ThemeContextProvider>
    </MemoryRouter>,
  );
  await screen.findByTestId("attendance-list-container");
};

const openList = (list: string) =>
  fireEvent.click(screen.getByTestId(`attendance-tab-${list}`));

const expectMove = (player_id: string, status: string) =>
  expect(api.post).toHaveBeenCalledWith(
    "/api/peladas/1/attendance",
    expect.objectContaining({ status, player_id }),
  );

describe("AttendanceListPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearFinanceCache();
  });

  it("opens on the confirmed players and lets anyone read the other lists", async () => {
    await renderPage();
    expect(screen.getByText("Confirmed Player")).toBeInTheDocument();
    expect(screen.queryByText("Pending Player")).not.toBeInTheDocument();

    openList("waitlist");
    expect(screen.getByText("Waitlist Player")).toBeInTheDocument();
    openList("pending");
    expect(screen.getByText("Pending Player")).toBeInTheDocument();
    openList("declined");
    expect(screen.getByText("Declined Player")).toBeInTheDocument();
  });

  it("gives players no control over other people", async () => {
    await renderPage();
    for (const list of ["confirmed", "waitlist", "pending", "declined"]) {
      openList(list);
      expect(screen.queryByTestId("attendance-card-menu")).toBeNull();
      expect(screen.queryByTestId("attendance-card-confirm")).toBeNull();
      expect(screen.queryByTestId("mark-as-paid-button")).toBeNull();
    }
    expect(screen.queryByTestId("close-attendance-button")).toBeNull();
  });

  it("says so when a list is empty", async () => {
    await renderPage({ players: [] });
    expect(
      screen.getByText("peladas.attendance.empty.confirmed"),
    ).toBeInTheDocument();
    openList("declined");
    expect(
      screen.getByText("peladas.attendance.empty.declined"),
    ).toBeInTheDocument();
  });

  it("shows every player of a long list", async () => {
    await renderPage({
      players: Array.from({ length: 14 }, (_, i) =>
        player(`${100 + i}`, `Player ${i + 1}`, "pending"),
      ),
    });
    openList("pending");
    expect(screen.getAllByTestId("attendance-card-name")).toHaveLength(14);
  });

  it("answers for the signed-in player without naming a target", async () => {
    await renderPage({
      players: [{ ...player("10", "Test User", "pending"), user_id: "1" }],
    });
    fireEvent.click(screen.getByTestId("attendance-confirm-button"));
    await waitFor(() => expect(api.post).toHaveBeenCalled());
    const [path, body] = (api.post as Mock).mock.calls[0];
    expect(path).toBe("/api/peladas/1/attendance");
    expect(body).toMatchObject({ status: "confirmed" });
  });

  it("lets an admin take a confirmed player off the list", async () => {
    await renderPage({ isAdmin: true });
    fireEvent.click(screen.getByTestId("attendance-card-menu"));
    fireEvent.click(screen.getByTestId("attendance-card-decline"));
    expectMove("10", "declined");
  });

  it("lets an admin promote from the waitlist", async () => {
    await renderPage({ isAdmin: true });
    openList("waitlist");
    fireEvent.click(screen.getByTestId("attendance-card-confirm"));
    expectMove("11", "confirmed");
  });

  it("lets an admin answer for a player who has not replied", async () => {
    await renderPage({ isAdmin: true });
    openList("pending");
    fireEvent.click(screen.getByTestId("attendance-card-confirm"));
    expectMove("12", "confirmed");
  });

  it("lets an admin put a declined player on the waitlist", async () => {
    await renderPage({ isAdmin: true });
    openList("declined");
    fireEvent.click(screen.getByTestId("attendance-card-menu"));
    fireEvent.click(screen.getByTestId("attendance-card-waitlist"));
    expectMove("13", "waitlist");
  });

  it("records the daily fee the group charges", async () => {
    await renderPage({ isAdmin: true });
    openList("waitlist");
    fireEvent.click(screen.getByTestId("mark-as-paid-button"));
    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        "/api/organizations/101/finance/transactions",
        expect.objectContaining({ player_id: "11", amount: 25 }),
      ),
    );
  });

  it("asks before refunding a paid fee", async () => {
    await renderPage({
      isAdmin: true,
      transactions: [
        {
          id: "tx1",
          player_id: "12",
          type: "income",
          category: "diarista_fee",
          status: "paid",
          amount: 25,
        },
      ],
    });
    openList("pending");
    fireEvent.click(screen.getByTestId("reverse-payment-button"));
    expect(api.post).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("confirm-refund-button"));
    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        "/api/organizations/101/finance/transactions/tx1/reverse",
      ),
    );
  });

  it("asks before closing the list", async () => {
    await renderPage({ isAdmin: true });
    fireEvent.click(screen.getByTestId("close-attendance-button"));
    expect(api.post).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("confirm-close-attendance-button"));
    await waitFor(() => expect(api.post).toHaveBeenCalled());
  });

  it("copies the confirmed players", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    await renderPage();
    fireEvent.click(screen.getByTestId("copy-players-button"));
    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining("1. Confirmed Player"),
    );
  });
});
