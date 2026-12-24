import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import PeladaVotingPage from "./PeladaVotingPage";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { api } from "../../../shared/api/client";
import { useAuth } from "../../../app/providers/AuthContext";

// Mock the API client
vi.mock("../../../shared/api/client", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

// Mock AuthContext
vi.mock("../../../app/providers/AuthContext", () => ({
  useAuth: vi.fn(() => ({
    user: { id: "1", name: "Current User", email: "me@test.com" },
    isAuthenticated: true,
  })),
}));

// Mock SecureAvatar
vi.mock("../../../shared/components/SecureAvatar", () => ({
  SecureAvatar: (props: { fallbackText?: string }) => (
    <div data-testid="secure-avatar" {...props}>
      {props.fallbackText}
    </div>
  ),
}));

// Mock MUI Rating component to easily test its value
vi.mock("@mui/material", async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>;
  return {
    ...actual,
    Rating: (props: {
      value: number | null;
      "data-testid"?: string;
      onChange?: (e: React.ChangeEvent<HTMLInputElement>, v: number) => void;
    }) => (
      <input
        type="number"
        data-testid={props["data-testid"]}
        value={props.value || ""}
        onChange={(e) => props.onChange?.(e, parseInt(e.target.value, 10))}
      />
    ),
  };
});

describe("PeladaVotingPage", () => {
  const mockVotingInfo = {
    can_vote: true,
    has_voted: false,
    eligible_players: [
      { player_id: "11", name: "Target Player", voting_enabled: true },
    ],
    voter_player_id: "10",
  };

  const mockVotingStatus = {
    voters: [{ player_id: "10", name: "Current User", has_voted: false }],
    total_eligible: 1,
    total_voted: 0,
  };

  const mockPeladaDetails = {
    pelada: { id: "1", is_admin: false },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as Mock).mockReturnValue({
      user: { id: "1", name: "Current User", email: "me@test.com" },
      isAuthenticated: true,
    });
  });

  const setupMocks = (
    info = mockVotingInfo,
    status = mockVotingStatus,
    details = mockPeladaDetails,
  ) => {
    (api.get as Mock).mockImplementation((path: string) => {
      if (path === "/api/peladas/1/voting-info") return Promise.resolve(info);
      if (path === "/api/peladas/1/voting-status")
        return Promise.resolve(status);
      if (path === "/api/peladas/1/full-details")
        return Promise.resolve(details);
      return Promise.reject(new Error(`Not found: ${path}`));
    });
  };

  it("pre-populates existing votes if available", async () => {
    const infoWithVotes = {
      ...mockVotingInfo,
      has_voted: true,
      eligible_players: [
        { player_id: "11", name: "Player 11", voting_enabled: true },
        { player_id: "12", name: "Player 12", voting_enabled: true },
      ],
      current_votes: [{ target_id: "11", stars: 4 }],
    };
    setupMocks(infoWithVotes);

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      const rating11 = screen.getByTestId("rating-11") as HTMLInputElement;
      expect(rating11.value).toBe("4");
      expect(
        screen.getByText("peladas.voting.info.already_voted_view_change"),
      ).toBeInTheDocument();
    });
  });

  it("keeps the save bar after everything else, so it covers nothing", async () => {
    setupMocks();
    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );
    const save = await screen.findByTestId("save-votes-button");
    const last = screen.getByText("peladas.voting.status.confidential_hint");
    expect(
      last.compareDocumentPosition(save) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("handles voting submission successfully", async () => {
    setupMocks();
    (api.post as Mock).mockResolvedValue({ votes_cast: 1 });

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByText("Target Player")).toBeInTheDocument(),
    );

    const rating = screen.getByTestId("rating-11");
    fireEvent.change(rating, { target: { value: "5" } });

    const saveButton = screen.getByTestId("save-votes-button");
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        "/api/peladas/1/votes/batch",
        expect.objectContaining({
          voter_id: "10",
          votes: [{ target_id: "11", stars: 5 }],
        }),
      );
      expect(
        screen.getAllByText("peladas.voting.success.saved")[0],
      ).toBeInTheDocument();
    });
  });

  it("handles submission failure", async () => {
    setupMocks();
    (api.post as Mock).mockRejectedValue(new Error("Save failed"));

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByTestId("save-votes-button")).toBeInTheDocument(),
    );
    fireEvent.change(screen.getByTestId("rating-11"), {
      target: { value: "5" },
    });
    fireEvent.click(screen.getByTestId("save-votes-button"));

    await waitFor(() => {
      expect(screen.getAllByText("Save failed")[0]).toBeInTheDocument();
    });
  });

  it("allows admin to disable and enable voting for players", async () => {
    const adminInfo = { ...mockVotingInfo, is_admin: true };
    setupMocks(adminInfo, mockVotingStatus);
    (api.post as Mock).mockResolvedValue({ updated: 1 });

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(screen.getByText("common.actions.disable")).toBeInTheDocument(),
    );

    // Disable
    fireEvent.click(screen.getByText("common.actions.disable"));
    fireEvent.click(screen.getAllByText("common.actions.disable")[1]); // Click in dialog

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        "/api/peladas/1/attendance/voting-enabled",
        expect.objectContaining({ player_id: "11", enabled: false }),
      );
      expect(screen.getByText("common.actions.enable")).toBeInTheDocument();
    });

    // Enable
    fireEvent.click(screen.getByText("common.actions.enable"));
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        "/api/peladas/1/attendance/voting-enabled",
        expect.objectContaining({ player_id: "11", enabled: true }),
      );
    });
  });

  it("handles unauthenticated state", async () => {
    (useAuth as Mock).mockReturnValue({ user: null, isAuthenticated: false });
    setupMocks();

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText("peladas.voting.error.unauthenticated"),
      ).toBeInTheDocument();
    });
  });

  it("handles cannot vote state for non-admins", async () => {
    const cannotVoteInfo = {
      ...mockVotingInfo,
      can_vote: false,
      message: "Custom message",
    };
    setupMocks(cannotVoteInfo);

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getAllByText("Custom message")[0]).toBeInTheDocument();
    });
  });

  it("renders voting status sidebar for admin", async () => {
    const adminInfo = { ...mockVotingInfo, is_admin: true };
    const status = {
      voters: [
        { player_id: "11", name: "Voter 11", has_voted: true },
        { player_id: "12", name: "Voter 12", has_voted: false },
      ],
      total_eligible: 2,
      total_voted: 1,
    };
    setupMocks(adminInfo, status);

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Voter 11")).toBeInTheDocument();
      expect(screen.getByText("Voter 12")).toBeInTheDocument();
      expect(
        screen.getByText("peladas.voting.status.voted (1)"),
      ).toBeInTheDocument();
      expect(
        screen.getByText("peladas.voting.status.pending (1)"),
      ).toBeInTheDocument();
    });
  });

  it("renders confidential voting status sidebar for non-admin without disclosing voters", async () => {
    const status = {
      voters: [],
      total_eligible: 2,
      total_voted: 1,
    };
    setupMocks(mockVotingInfo, status);

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.queryByText("Voter 11")).not.toBeInTheDocument();
      expect(screen.queryByText("Voter 12")).not.toBeInTheDocument();
      expect(
        screen.getByText("peladas.voting.status.votes_count"),
      ).toBeInTheDocument();
      expect(
        screen.getByText("peladas.voting.status.confidential_hint"),
      ).toBeInTheDocument();
    });
  });

  it("handles data load failure", async () => {
    (api.get as Mock).mockRejectedValue(new Error("Load fail"));

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Load fail")).toBeInTheDocument();
    });
  });

  it("renders warning when no players are eligible for voting", async () => {
    const emptyInfo = { ...mockVotingInfo, eligible_players: [] };
    setupMocks(emptyInfo);

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText("peladas.voting.warning.no_eligible_players"),
      ).toBeInTheDocument();
    });
  });

  it("renders player avatars in the voting cards and status sidebar", async () => {
    const infoWithAvatars = {
      ...mockVotingInfo,
      is_admin: true,
      eligible_players: [
        {
          player_id: "11",
          user_id: "101",
          avatar_filename: "avatar11.png",
          name: "Target Player",
          voting_enabled: true,
        },
      ],
    };
    const statusWithAvatars = {
      voters: [
        {
          player_id: "10",
          user_id: "100",
          avatar_filename: "avatar10.png",
          name: "Current User",
          has_voted: false,
        },
      ],
      total_eligible: 1,
      total_voted: 0,
    };
    setupMocks(infoWithAvatars, statusWithAvatars);

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      const secureAvatars = screen.getAllByTestId("secure-avatar");
      expect(secureAvatars.length).toBeGreaterThanOrEqual(2);
    });
  });

  it("hides view results button when voting has not ended even if user cannot vote", async () => {
    const adminInfoNotEnded = {
      ...mockVotingInfo,
      can_vote: false,
      is_admin: true,
      voting_ended: false,
    };
    setupMocks(adminInfoNotEnded);

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("voting-page-container")).toBeInTheDocument();
    });
    expect(
      screen.queryByText("peladas.voting.button.view_results"),
    ).not.toBeInTheDocument();
  });

  it("shows view results button only when voting has ended", async () => {
    const endedInfo = {
      ...mockVotingInfo,
      can_vote: false,
      is_admin: true,
      voting_ended: true,
    };
    setupMocks(endedInfo);

    render(
      <MemoryRouter initialEntries={["/peladas/1/voting"]}>
        <Routes>
          <Route path="/peladas/:id/voting" element={<PeladaVotingPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText("peladas.voting.button.view_results"),
      ).toBeInTheDocument();
    });
  });
});
