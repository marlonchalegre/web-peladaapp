/* eslint-disable @typescript-eslint/no-explicit-any */
import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { usePeladaDetail } from "./usePeladaDetail";
import { MemoryRouter } from "react-router-dom";

// Stable mocks
const stableT = (key: string) => key;
const stableTranslation = {
  t: stableT,
  i18n: { language: "en", changeLanguage: vi.fn() },
};
vi.mock("react-i18next", () => ({
  useTranslation: () => stableTranslation,
}));

const stableUser = { id: "u1", name: "User 1", admin_orgs: ["org1"] };
vi.mock("../../../app/providers/AuthContext", () => ({
  useAuth: () => ({
    user: stableUser,
    isLoggedIn: true,
  }),
}));

const { mockApiClient, mockApi } = vi.hoisted(() => ({
  mockApiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
  mockApi: {
    getPeladaFullDetails: vi.fn(),
    getOrganizationFinance: vi.fn(),
    beginPelada: vi.fn(),
    closePelada: vi.fn(),
    deletePelada: vi.fn(),
    createTeam: vi.fn(),
    deleteTeam: vi.fn(),
    addMatchLineupPlayer: vi.fn(),
    addPlayerToTeam: vi.fn(),
    removePlayerFromTeam: vi.fn(),
    updateVotingEnabled: vi.fn(),
    getInviteLink: vi.fn(),
    updatePelada: vi.fn(),
    updateArrivalOrder: vi.fn(),
    replacePeladaTeamsPlayers: vi.fn(),
    randomizeTeams: vi.fn(),
    addPlayersToPeladaFromOrg: vi.fn(),
    markTransactionPaid: vi.fn(),
    reverseTransactionPayment: vi.fn(),
    batchUpdateAttendance: vi.fn(),
    updateAttendance: vi.fn(),
    addTransaction: vi.fn(),
    reverseTransaction: vi.fn(),
  },
}));

vi.mock("../../../shared/api/client", () => ({
  api: mockApiClient,
}));

vi.mock("../../../shared/api/endpoints", () => ({
  createApi: vi.fn(() => mockApi),
}));

describe("usePeladaDetail", () => {
  const peladaId = "p1";

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    window.confirm = vi.fn().mockReturnValue(true);

    // Default resolve for all mockApi methods
    Object.values(mockApi).forEach((m) => {
      if (typeof (m as any).mockResolvedValue === "function")
        (m as any).mockResolvedValue({});
    });
    // Default resolve for apiClient
    Object.values(mockApiClient).forEach((m) =>
      (m as any).mockResolvedValue({}),
    );

    mockApi.getPeladaFullDetails.mockResolvedValue({
      pelada: { id: peladaId, status: "open", organization_id: "org1" },
      teams: [],
      available_players: [],
      voting_info: null,
      pelada_transactions: [],
      scores: {},
    });
  });

  it("should initialize and fetch data", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    expect(result.current.pelada?.id).toBe(peladaId);
  });

  it("should handle handleRandomizeTeams successfully", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handleRandomizeTeams({
        algorithm: "classic",
        useHistory: false,
      });
    });
    expect(mockApiClient.post).toHaveBeenCalledWith(
      expect.stringContaining("randomize"),
      expect.anything(),
    );
  });

  it("should handle handleUpdatePlayersPerTeam successfully", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handleUpdatePlayersPerTeam(5);
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ players_per_team: 5 }),
    );
  });

  it("should handle handleUpdateNumTeams successfully", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handleUpdateNumTeams(3);
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ num_teams: 3 }),
    );
  });

  it("should handle handleAddPlayersFromOrg successfully", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handleAddPlayersFromOrg(["pl1"]);
    });
    expect(mockApi.batchUpdateAttendance).toHaveBeenCalledWith(
      peladaId,
      ["pl1"],
      "confirmed",
    );
  });

  it("records the daily fee the group charges, not R$ 0", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    mockApi.getOrganizationFinance.mockResolvedValue({ diarista_price: 20 });
    await act(async () => {
      await result.current.handleMarkPaid("pl1");
    });
    expect(mockApi.getOrganizationFinance).toHaveBeenCalledWith("org1");
    expect(mockApi.addTransaction).toHaveBeenCalledWith(
      "org1",
      expect.objectContaining({ player_id: "pl1", amount: 20 }),
    );
  });

  it("should handle handleReversePayment successfully", async () => {
    mockApi.getPeladaFullDetails.mockResolvedValue({
      pelada: { id: peladaId, status: "open", organization_id: "org1" },
      pelada_transactions: [
        {
          id: "tx1",
          player_id: "pl1",
          type: "income",
          category: "diarista_fee",
          status: "paid",
        },
      ],
      teams: [],
      available_players: [],
      voting_info: null,
      scores: {},
    });
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handleReversePayment("pl1");
    });
    expect(mockApi.reverseTransaction).toHaveBeenCalledWith("org1", "tx1");
  });

  it("should handle dropToFixedGk successfully", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    const mockEvent = {
      preventDefault: vi.fn(),
      dataTransfer: {
        getData: vi
          .fn()
          .mockReturnValue(
            JSON.stringify({ playerId: "pl1", sourceTeamId: null }),
          ),
      },
    } as any;
    await act(async () => {
      await result.current.dropToFixedGk(mockEvent, "home");
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ home_fixed_goalkeeper_id: "pl1" }),
    );
  });

  it("should handle removeFixedGk successfully", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.removeFixedGk("home");
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ home_fixed_goalkeeper_id: null }),
    );
  });

  it("defaults to the classic draw and keeps history off", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handleRandomizeTeams({
        algorithm: "classic",
        useHistory: false,
      });
    });
    expect(mockApiClient.post).toHaveBeenCalledWith(
      expect.stringContaining("randomize"),
      expect.objectContaining({ algorithm: "classic", use_history: false }),
    );
  });

  it("sends the chosen algorithm and chemistry flag", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handleRandomizeTeams({
        algorithm: "gemini",
        useHistory: true,
      });
    });
    expect(mockApiClient.post).toHaveBeenCalledWith(
      expect.stringContaining("randomize"),
      expect.objectContaining({ algorithm: "gemini", use_history: true }),
    );
  });

  it("keeps the justification the draw returned", async () => {
    const justification = { algorithm: "gpt", teams: [], metrics: {} };
    mockApiClient.post.mockResolvedValueOnce({
      success: true,
      algorithm: "gpt",
      justification,
    });

    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handleRandomizeTeams({
        algorithm: "gpt",
        useHistory: false,
      });
    });
    expect(result.current.drawJustification).toEqual(justification);
  });

  it("holds no justification for the classic draw", async () => {
    mockApiClient.post.mockResolvedValueOnce({
      success: true,
      algorithm: "classic",
      justification: null,
    });

    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handleRandomizeTeams({
        algorithm: "classic",
        useHistory: false,
      });
    });
    expect(result.current.drawJustification).toBeNull();
  });

  it("drops any previous justification when a draw fails", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });

    mockApiClient.post.mockResolvedValueOnce({
      success: true,
      algorithm: "gpt",
      justification: { algorithm: "gpt", teams: [], metrics: {} },
    });
    await act(async () => {
      await result.current.handleRandomizeTeams({
        algorithm: "gpt",
        useHistory: false,
      });
    });
    expect(result.current.drawJustification).not.toBeNull();

    mockApiClient.post.mockRejectedValueOnce(new Error("Draw Error"));
    await act(async () => {
      await result.current.handleRandomizeTeams({
        algorithm: "gpt",
        useHistory: false,
      });
    });
    expect(result.current.drawJustification).toBeNull();
    expect(result.current.error).toBe("Draw Error");
  });

  it("should set error if handleRandomizeTeams fails", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    mockApiClient.post.mockRejectedValueOnce(new Error("Randomize Error"));
    await act(async () => {
      await result.current.handleRandomizeTeams({
        algorithm: "classic",
        useHistory: false,
      });
    });
    expect(result.current.error).toBe("Randomize Error");
  });

  it("should set error if handleReversePayment fails", async () => {
    mockApi.getPeladaFullDetails.mockResolvedValue({
      pelada: { id: peladaId, status: "open", organization_id: "org1" },
      pelada_transactions: [
        {
          id: "tx1",
          player_id: "pl1",
          type: "income",
          category: "diarista_fee",
          status: "paid",
        },
      ],
      teams: [],
      available_players: [],
      voting_info: null,
      scores: {},
    });
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    mockApi.reverseTransaction.mockRejectedValueOnce(
      new Error("Reversal Error"),
    );
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    await act(async () => {
      await result.current.handleReversePayment("pl1");
    });
    expect(result.current.error).toBe("Reversal Error");
    consoleSpy.mockRestore();
  });

  it("should execute handlePerformSwap when incoming player comes from another team", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handlePerformSwap(
        "incomingPlayer",
        "targetTeam",
        "sourceTeam",
        "playerToReplace",
      );
    });
    expect(mockApi.removePlayerFromTeam).toHaveBeenCalledWith(
      "targetTeam",
      "playerToReplace",
    );
    expect(mockApi.removePlayerFromTeam).toHaveBeenCalledWith(
      "sourceTeam",
      "incomingPlayer",
    );
    expect(mockApi.addPlayerToTeam).toHaveBeenCalledWith(
      "targetTeam",
      "incomingPlayer",
      false,
    );
    expect(mockApi.addPlayerToTeam).toHaveBeenCalledWith(
      "sourceTeam",
      "playerToReplace",
      false,
    );
  });

  it("should execute handlePerformSwap when incoming player is fixed goalkeeper on bench", async () => {
    mockApi.getPeladaFullDetails.mockResolvedValue({
      pelada: {
        id: peladaId,
        status: "open",
        organization_id: "org1",
        home_fixed_goalkeeper_id: "incomingPlayer",
        away_fixed_goalkeeper_id: "incomingPlayerAway",
      },
      teams: [],
      available_players: [],
      voting_info: null,
      scores: {},
    });
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null), {
      timeout: 2000,
    });
    await act(async () => {
      await result.current.handlePerformSwap(
        "incomingPlayer",
        "targetTeam",
        null,
        "playerToReplace",
      );
    });
    expect(mockApi.removePlayerFromTeam).toHaveBeenCalledWith(
      "targetTeam",
      "playerToReplace",
    );
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ home_fixed_goalkeeper_id: null }),
    );
    expect(mockApi.addPlayerToTeam).toHaveBeenCalledWith(
      "targetTeam",
      "incomingPlayer",
      false,
    );

    // Swap away fixed GK
    await act(async () => {
      await result.current.handlePerformSwap(
        "incomingPlayerAway",
        "targetTeam",
        null,
        "playerToReplace",
      );
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ away_fixed_goalkeeper_id: null }),
    );

    // Swap fail path with non-Error
    mockApi.removePlayerFromTeam.mockRejectedValueOnce("String Swap Error");
    await act(async () => {
      await result.current.handlePerformSwap(
        "incomingPlayer",
        "targetTeam",
        null,
        "playerToReplace",
      );
    });
    expect(result.current.error).toBe("Swap failed");
  });

  it("should cover dropToBench branches: processing, parseDrag error, and GK unsetting", async () => {
    mockApi.getPeladaFullDetails.mockResolvedValue({
      pelada: {
        id: peladaId,
        status: "open",
        organization_id: "org1",
        home_fixed_goalkeeper_id: "gkHome",
        away_fixed_goalkeeper_id: "gkAway",
      },
      teams: [],
      available_players: [],
      voting_info: null,
      scores: {},
    });

    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null));

    // 1. parseDrag returns null (getData throws)
    const malformedEvent = {
      preventDefault: vi.fn(),
      dataTransfer: {
        getData: vi.fn().mockImplementation(() => {
          throw new Error("fail");
        }),
      },
    } as any;
    await act(async () => {
      await result.current.dropToBench(malformedEvent);
    });
    expect(mockApiClient.put).not.toHaveBeenCalled();

    // 2. dropToBench for home GK
    const homeGkEvent = {
      preventDefault: vi.fn(),
      dataTransfer: {
        getData: vi
          .fn()
          .mockReturnValue(
            JSON.stringify({ playerId: "gkHome", sourceTeamId: null }),
          ),
      },
    } as any;
    await act(async () => {
      await result.current.dropToBench(homeGkEvent);
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ home_fixed_goalkeeper_id: null }),
    );

    // 3. dropToBench for away GK
    const awayGkEvent = {
      preventDefault: vi.fn(),
      dataTransfer: {
        getData: vi
          .fn()
          .mockReturnValue(
            JSON.stringify({ playerId: "gkAway", sourceTeamId: null }),
          ),
      },
    } as any;
    await act(async () => {
      await result.current.dropToBench(awayGkEvent);
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ away_fixed_goalkeeper_id: null }),
    );

    // 4. dropToBench error path with non-Error
    mockApiClient.put.mockRejectedValueOnce("String Bench Error");
    await act(async () => {
      await result.current.dropToBench(homeGkEvent);
    });
    expect(result.current.error).toBe(
      "peladas.detail.error.move_to_bench_failed",
    );
  });

  it("should cover dropToTeam branches: same team, unsetting global GKs, and errors", async () => {
    mockApi.getPeladaFullDetails.mockResolvedValue({
      pelada: {
        id: peladaId,
        status: "open",
        organization_id: "org1",
        home_fixed_goalkeeper_id: "gkHome",
        away_fixed_goalkeeper_id: "gkAway",
      },
      teams: [],
      available_players: [],
      voting_info: null,
      scores: {},
    });

    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null));

    // Same team guard
    const sameTeamEvent = {
      preventDefault: vi.fn(),
      dataTransfer: {
        getData: vi
          .fn()
          .mockReturnValue(
            JSON.stringify({ playerId: "pl1", sourceTeamId: "team1" }),
          ),
      },
    } as any;
    await act(async () => {
      await result.current.dropToTeam(sameTeamEvent, "team1");
    });
    expect(mockApi.addPlayerToTeam).not.toHaveBeenCalled();

    // Move home GK to team2
    const homeGkEvent = {
      preventDefault: vi.fn(),
      dataTransfer: {
        getData: vi
          .fn()
          .mockReturnValue(
            JSON.stringify({ playerId: "gkHome", sourceTeamId: null }),
          ),
      },
    } as any;
    await act(async () => {
      await result.current.dropToTeam(homeGkEvent, "team2");
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ home_fixed_goalkeeper_id: null }),
    );
    expect(mockApi.addPlayerToTeam).toHaveBeenCalledWith(
      "team2",
      "gkHome",
      false,
    );

    // Move away GK to team2
    const awayGkEvent = {
      preventDefault: vi.fn(),
      dataTransfer: {
        getData: vi
          .fn()
          .mockReturnValue(
            JSON.stringify({ playerId: "gkAway", sourceTeamId: null }),
          ),
      },
    } as any;
    await act(async () => {
      await result.current.dropToTeam(awayGkEvent, "team2");
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ away_fixed_goalkeeper_id: null }),
    );

    // non-Error reject in dropToTeam
    mockApi.addPlayerToTeam.mockRejectedValueOnce("String Team Drop Error");
    await act(async () => {
      await result.current.dropToTeam(homeGkEvent, "team2");
    });
    expect(result.current.error).toBe(
      "peladas.detail.error.move_player_failed",
    );
  });

  it("should cover dropToFixedGk and removeFixedGk branches and errors", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null));

    // dropToFixedGk away side
    const mockEvent = {
      preventDefault: vi.fn(),
      dataTransfer: {
        getData: vi
          .fn()
          .mockReturnValue(
            JSON.stringify({ playerId: "pl1", sourceTeamId: "team1" }),
          ),
      },
    } as any;
    await act(async () => {
      await result.current.dropToFixedGk(mockEvent, "away");
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ away_fixed_goalkeeper_id: "pl1" }),
    );

    // dropToFixedGk error
    mockApiClient.put.mockRejectedValueOnce("String GK Error");
    await act(async () => {
      await result.current.dropToFixedGk(mockEvent, "home");
    });
    expect(result.current.error).toBe(
      "peladas.detail.error.set_goalkeeper_failed",
    );

    // removeFixedGk away side
    await act(async () => {
      await result.current.removeFixedGk("away");
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({ away_fixed_goalkeeper_id: null }),
    );

    // removeFixedGk error
    mockApiClient.put.mockRejectedValueOnce("String Remove GK Error");
    await act(async () => {
      await result.current.removeFixedGk("home");
    });
    expect(result.current.error).toBe(
      "peladas.detail.error.remove_player_failed",
    );
  });

  it("should cover handleSetGoalkeeper, handleRemovePlayer, and handleUpdatePlayersPerTeam error branches", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null));

    // handleSetGoalkeeper error
    mockApi.addPlayerToTeam.mockRejectedValueOnce("GK Set Error");
    await act(async () => {
      await result.current.handleSetGoalkeeper("team1", "pl1");
    });
    expect(result.current.error).toBe(
      "peladas.detail.error.set_goalkeeper_failed",
    );

    // handleRemovePlayer error
    mockApi.removePlayerFromTeam.mockRejectedValueOnce("Remove Error");
    await act(async () => {
      await result.current.handleRemovePlayer("team1", "pl1");
    });
    expect(result.current.error).toBe(
      "peladas.detail.error.remove_player_failed",
    );

    // handleUpdatePlayersPerTeam error
    mockApiClient.put.mockRejectedValueOnce("Count Update Error");
    await act(async () => {
      await result.current.handleUpdatePlayersPerTeam(6);
    });
    expect(result.current.error).toBe("peladas.detail.error.update_failed");
  });

  it("should cover handleCreateTeam and handleDeleteTeam branches and errors", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null));

    // handleCreateTeam error
    mockApi.createTeam.mockRejectedValueOnce("Create Team Error");
    await act(async () => {
      await result.current.handleCreateTeam("Team New");
    });
    expect(result.current.error).toBe(
      "peladas.detail.error.create_team_failed",
    );

    // handleDeleteTeam error
    mockApi.deleteTeam.mockRejectedValueOnce("Delete Team Error");
    await act(async () => {
      await result.current.handleDeleteTeam("team1");
    });
    expect(result.current.error).toBe(
      "peladas.detail.error.delete_team_failed",
    );
  });

  it("should cover handleToggleFixedGoalkeepers, handleAddPlayersFromOrg, and payment guards/failures", async () => {
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).not.toBe(null));

    // handleToggleFixedGoalkeepers with disabled
    await act(async () => {
      await result.current.handleToggleFixedGoalkeepers(false);
    });
    expect(mockApiClient.put).toHaveBeenCalledWith(
      expect.stringContaining(peladaId),
      expect.objectContaining({
        fixed_goalkeepers: false,
        home_fixed_goalkeeper_id: null,
        away_fixed_goalkeeper_id: null,
      }),
    );

    // handleToggleFixedGoalkeepers error
    mockApiClient.put.mockRejectedValueOnce("Toggle Error");
    await act(async () => {
      await result.current.handleToggleFixedGoalkeepers(true);
    });
    expect(result.current.error).toBe("peladas.detail.error.update_failed");

    // handleAddPlayersFromOrg error
    mockApi.batchUpdateAttendance.mockRejectedValueOnce("Batch Error");
    await act(async () => {
      await result.current.handleAddPlayersFromOrg(["pl1"]);
    });
    expect(result.current.error).toBe("peladas.detail.error.update_failed");

    // handleMarkPaid error with non-Error
    mockApi.addTransaction.mockRejectedValueOnce("Payment Error");
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    await act(async () => {
      await result.current.handleMarkPaid("pl1");
    });
    expect(result.current.error).toBe(
      "organizations.management.finance.transactions.error.add_failed",
    );
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it("should guard handleMarkPaid and handleReversePayment when pelada is null", async () => {
    mockApi.getPeladaFullDetails.mockResolvedValue({
      pelada: null,
      teams: [],
      available_players: [],
      voting_info: null,
      scores: {},
    });
    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });
    await waitFor(() => expect(result.current.pelada).toBeNull());

    await act(async () => {
      await result.current.handleMarkPaid("pl1");
    });
    expect(mockApi.addTransaction).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.handleReversePayment("pl1");
    });
    expect(mockApi.reverseTransaction).not.toHaveBeenCalled();
  });

  describe("draw justification sessionStorage persistence", () => {
    const storageKey = `pelada_draw_justification_${peladaId}`;
    const justification = {
      algorithm: "gpt",
      teams: [],
      metrics: { squad_mean: 7.2 },
    };

    beforeEach(() => {
      sessionStorage.clear();
    });

    afterEach(() => {
      sessionStorage.clear();
    });

    it("restores a previously saved justification on mount", () => {
      sessionStorage.setItem(storageKey, JSON.stringify(justification));

      const { result } = renderHook(() => usePeladaDetail(peladaId), {
        wrapper: MemoryRouter,
      });

      expect(result.current.drawJustification).toEqual(justification);
    });

    it("treats a corrupted stored value as no justification", () => {
      sessionStorage.setItem(storageKey, "{not-json");

      const { result } = renderHook(() => usePeladaDetail(peladaId), {
        wrapper: MemoryRouter,
      });

      expect(result.current.drawJustification).toBeNull();
    });

    it("persists the justification after a successful AI draw", async () => {
      mockApiClient.post.mockResolvedValueOnce({
        success: true,
        algorithm: "gpt",
        justification,
      });

      const { result } = renderHook(() => usePeladaDetail(peladaId), {
        wrapper: MemoryRouter,
      });
      await waitFor(() => expect(result.current.pelada).not.toBe(null), {
        timeout: 2000,
      });

      await act(async () => {
        await result.current.handleRandomizeTeams({
          algorithm: "gpt",
          useHistory: false,
        });
      });

      const stored = sessionStorage.getItem(storageKey);
      expect(stored).toBeTruthy();
      expect(JSON.parse(stored!)).toEqual(justification);
    });

    it("removes the stored justification when the draw returns none", async () => {
      sessionStorage.setItem(storageKey, JSON.stringify(justification));
      mockApiClient.post.mockResolvedValueOnce({
        success: true,
        algorithm: "classic",
        justification: null,
      });

      const { result } = renderHook(() => usePeladaDetail(peladaId), {
        wrapper: MemoryRouter,
      });
      expect(result.current.drawJustification).toEqual(justification);

      await act(async () => {
        await result.current.handleRandomizeTeams({
          algorithm: "classic",
          useHistory: false,
        });
      });

      expect(result.current.drawJustification).toBeNull();
      expect(sessionStorage.getItem(storageKey)).toBeNull();
    });

    it("removes the stored justification when a draw fails", async () => {
      sessionStorage.setItem(storageKey, JSON.stringify(justification));
      mockApiClient.post.mockRejectedValueOnce(new Error("Draw down"));

      const { result } = renderHook(() => usePeladaDetail(peladaId), {
        wrapper: MemoryRouter,
      });

      await act(async () => {
        await result.current.handleRandomizeTeams({
          algorithm: "gpt",
          useHistory: false,
        });
      });

      expect(result.current.drawJustification).toBeNull();
      expect(sessionStorage.getItem(storageKey)).toBeNull();
    });

    it("clears state and storage when the justification is dismissed", async () => {
      sessionStorage.setItem(storageKey, JSON.stringify(justification));

      const { result } = renderHook(() => usePeladaDetail(peladaId), {
        wrapper: MemoryRouter,
      });
      expect(result.current.drawJustification).toEqual(justification);

      act(() => {
        result.current.dismissDrawJustification();
      });

      expect(result.current.drawJustification).toBeNull();
      expect(sessionStorage.getItem(storageKey)).toBeNull();
    });
  });

  it("deduplicates players in teams and bench if duplicate entries are returned", async () => {
    mockApi.getPeladaFullDetails.mockResolvedValue({
      pelada: {
        id: peladaId,
        status: "open",
        organization_id: "org1",
      },
      teams: [
        {
          id: "team1",
          name: "Team 1",
          pelada_id: peladaId,
          players: [
            {
              id: "p1",
              name: "Player 1",
              user: { id: "u1", name: "Player 1" },
            },
            {
              id: "p1",
              name: "Player 1",
              user: { id: "u1", name: "Player 1" },
            },
            {
              id: "p2",
              name: "Player 2",
              user: { id: "u2", name: "Player 2" },
            },
          ],
        },
      ],
      available_players: [
        { id: "p3", name: "Player 3", user: { id: "u3", name: "Player 3" } },
        { id: "p3", name: "Player 3", user: { id: "u3", name: "Player 3" } },
      ],
    });

    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(result.current.teamPlayers["team1"]).toHaveLength(2);
    });
    expect(result.current.teamPlayers["team1"].map((p) => p.id)).toEqual([
      "p1",
      "p2",
    ]);
    expect(result.current.benchPlayers).toHaveLength(1);
    expect(result.current.benchPlayers[0].id).toBe("p3");
  });

  it("guards against concurrent dropToTeam calls (ignores duplicate simultaneous drop events)", async () => {
    mockApi.getPeladaFullDetails.mockResolvedValue({
      pelada: {
        id: peladaId,
        status: "open",
        organization_id: "org1",
      },
      teams: [
        { id: "team1", name: "Team 1", pelada_id: peladaId, players: [] },
      ],
      available_players: [
        { id: "p1", name: "Player 1", user: { id: "u1", name: "Player 1" } },
      ],
    });

    let resolveAdd: () => void;
    mockApi.addPlayerToTeam.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveAdd = resolve;
        }),
    );

    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: MemoryRouter,
    });

    await waitFor(() => {
      expect(result.current.pelada).not.toBeNull();
    });

    const dropEvent1 = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        getData: vi
          .fn()
          .mockReturnValue(
            JSON.stringify({ playerId: "p1", sourceTeamId: null }),
          ),
      },
    } as any;

    const dropEvent2 = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        getData: vi
          .fn()
          .mockReturnValue(
            JSON.stringify({ playerId: "p1", sourceTeamId: null }),
          ),
      },
    } as any;

    // Simulate two concurrent drop events (e.g. from bubbling)
    let p1Promise: Promise<void>;
    let p2Promise: Promise<void>;
    act(() => {
      p1Promise = result.current.dropToTeam(dropEvent1, "team1");
      p2Promise = result.current.dropToTeam(dropEvent2, "team1");
    });

    resolveAdd!();
    await act(async () => {
      await Promise.all([p1Promise, p2Promise]);
    });

    expect(mockApi.addPlayerToTeam).toHaveBeenCalledTimes(1);
  });

  it("handles remove player from pelada via updateAttendance declined", async () => {
    mockApi.getPeladaFullDetails.mockResolvedValue({
      pelada: { id: "p1", organization_id: "org1", status: "open" },
      teams: [],
      available_players: [
        {
          id: "player-to-remove",
          user_id: "u-rem",
          user: { id: "u-rem", name: "To Remove" },
        },
      ],
      users_map: {},
      org_players_map: {},
      voting_info: null,
      pelada_transactions: [],
    });
    mockApi.updateAttendance.mockResolvedValue({ updated: 1 });

    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: ({ children }) => <MemoryRouter>{children}</MemoryRouter>,
    });

    await waitFor(() => {
      expect(result.current.availablePlayers.length).toBe(1);
    });

    await act(async () => {
      await result.current.handleRemovePlayerFromPelada("player-to-remove");
    });

    expect(mockApi.updateAttendance).toHaveBeenCalledWith(
      "p1",
      "declined",
      "player-to-remove",
    );
    expect(mockApi.getPeladaFullDetails).toHaveBeenCalledTimes(2);
  });

  it("saves arrival order (with optional arrival_fifo draw) and confirms captain draft", async () => {
    mockApi.updateArrivalOrder.mockResolvedValue({});
    mockApi.replacePeladaTeamsPlayers.mockResolvedValue({});
    mockApiClient.post.mockResolvedValue({ success: true });

    const { result } = renderHook(() => usePeladaDetail(peladaId), {
      wrapper: ({ children }) => <MemoryRouter>{children}</MemoryRouter>,
    });

    await waitFor(() => expect(result.current.pelada).not.toBeNull());

    await act(async () => {
      await result.current.handleSaveArrivalOrder(["pl1", "pl2"], true);
    });
    expect(mockApi.updateArrivalOrder).toHaveBeenCalledWith("p1", [
      "pl1",
      "pl2",
    ]);
    expect(mockApiClient.post).toHaveBeenCalledWith(
      "/api/peladas/p1/teams/randomize",
      expect.objectContaining({ algorithm: "arrival_fifo" }),
    );

    await act(async () => {
      await result.current.handleConfirmCaptainDraft({
        t1: ["pl1"],
        t2: ["pl2"],
      });
    });
    expect(mockApi.replacePeladaTeamsPlayers).toHaveBeenCalledWith("p1", {
      t1: ["pl1"],
      t2: ["pl2"],
    });
  });
});
