import { StrictMode } from "react";
import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import {
  act,
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import PeladaFormatPage from "./PeladaFormatPage";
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

const mockT = (key: string, defaultVal?: string | { defaultValue?: string }) =>
  typeof defaultVal === "string" ? defaultVal : defaultVal?.defaultValue || key;

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: mockT,
  }),
}));

describe("PeladaFormatPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("keeps the chosen format when a superseded load answers late", async () => {
    const answers: ((value: unknown) => void)[] = [];
    (api.get as Mock).mockImplementation(
      () => new Promise((resolve) => answers.push(resolve)),
    );
    const details = {
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        is_admin: true,
        format: "round_robin",
        format_config: {},
      },
      teams: [],
    };

    render(
      <StrictMode>
        <MemoryRouter initialEntries={["/peladas/1/format"]}>
          <Routes>
            <Route path="/peladas/:id/format" element={<PeladaFormatPage />} />
          </Routes>
        </MemoryRouter>
      </StrictMode>,
    );
    await waitFor(() => expect(answers).toHaveLength(2));

    await act(async () => answers[1](details));
    fireEvent.click(screen.getByTestId("format-option-winner_stays_on"));
    await act(async () => answers[0](details));

    expect(screen.getByTestId("format-option-winner_stays_on")).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("pre-fills organization default format and saves format on next", async () => {
    (api.get as Mock).mockResolvedValue({
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        is_admin: true,
        has_schedule_plan: false,
        format: "round_robin",
        format_config: {},
        org_default_format: "championship_final",
        org_default_format_config: {
          matches_per_team: 6,
          knockout_tiebreaker: "penalties",
        },
      },
      teams: [
        { id: "t1", name: "Time 1" },
        { id: "t2", name: "Time 2" },
        { id: "t3", name: "Time 3" },
      ],
    });
    (api.put as Mock).mockResolvedValue({});

    render(
      <MemoryRouter initialEntries={["/peladas/1/format"]}>
        <Routes>
          <Route path="/peladas/:id/format" element={<PeladaFormatPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(
        screen.getByTestId("pelada-format-page-title"),
      ).toBeInTheDocument(),
    );

    expect(screen.getByTestId("pelada-wizard-stepper")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("wizard-next-to-teams"));

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith("/api/peladas/1", {
        format: "championship_final",
        format_config: expect.objectContaining({
          matches_per_team: 6,
          knockout_tiebreaker: "penalties",
        }),
      });
      expect(mockNavigate).toHaveBeenCalledWith("/peladas/1");
    });
  });

  it("redirects non-admins to the teams page", async () => {
    (api.get as Mock).mockResolvedValue({
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        is_admin: false,
      },
      teams: [],
    });

    render(
      <MemoryRouter initialEntries={["/peladas/1/format"]}>
        <Routes>
          <Route path="/peladas/:id/format" element={<PeladaFormatPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/peladas/1");
    });
  });

  it("skips PUT when format and config are unchanged and shows load error on failure", async () => {
    (api.get as Mock).mockResolvedValueOnce({
      pelada: {
        id: "1",
        organization_id: "101",
        status: "open",
        is_admin: true,
        format: "round_robin",
        format_config: { matches_per_team: 2 },
      },
      teams: [],
    });

    const { unmount } = render(
      <MemoryRouter initialEntries={["/peladas/1/format"]}>
        <Routes>
          <Route path="/peladas/:id/format" element={<PeladaFormatPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("wizard-next-to-teams")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId("wizard-next-to-teams"));
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/peladas/1");
    });
    expect(api.put).not.toHaveBeenCalled();
    unmount();

    (api.get as Mock).mockRejectedValueOnce(new Error("Format load failed"));
    render(
      <MemoryRouter initialEntries={["/peladas/1/format"]}>
        <Routes>
          <Route path="/peladas/:id/format" element={<PeladaFormatPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByText("Format load failed")).toBeInTheDocument();
  });
});
