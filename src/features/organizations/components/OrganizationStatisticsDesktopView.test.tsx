import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider, type PaletteMode } from "@mui/material";
import { getTheme } from "../../../lib/theme";
import type { ComponentProps } from "react";
import OrganizationStatisticsDesktopView from "./OrganizationStatisticsDesktopView";
import { clearAvatarCache } from "../../../shared/utils/avatar-cache";
import type {
  Organization,
  OrganizationPlayerStats,
  WeeklyPresence,
} from "../../../shared/api/endpoints";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    i18n: { language: "pt-BR", changeLanguage: vi.fn() },
  }),
}));

vi.mock("../../../shared/api/client", () => ({
  api: {
    apiBaseUrl: "http://test-api",
  },
}));

type ViewProps = ComponentProps<typeof OrganizationStatisticsDesktopView>;

const mkStat = (
  id: string,
  name: string,
  goal: number,
  assist: number,
  extra: Partial<OrganizationPlayerStats> = {},
): OrganizationPlayerStats =>
  ({
    player_id: id,
    user_id: id,
    player_name: name,
    avatar_filename: `${id}-avatar.jpg`,
    peladas_played: 20,
    goal,
    assist,
    own_goal: 0,
    avg_rating: 7,
    titles: 0,
    total_peladas: 28,
    ...extra,
  }) as OrganizationPlayerStats;

describe("OrganizationStatisticsDesktopView", () => {
  const org = { id: "org-1", name: "100Fôlego" } as Organization;

  const stats: OrganizationPlayerStats[] = [
    mkStat("u1", "Rafael Duarte", 30, 5, {
      titles: 9,
      avg_rating: 7.6,
      peladas_played: 28,
    }),
    mkStat("u2", "Zé Ricardo", 20, 8, {
      peladas_played: 28,
      avg_rating: 7.4,
    }),
    mkStat("u3", "Bruno S.", 18, 6),
    mkStat("u4", "Léo Prado", 17, 35, { avg_rating: 8.1 }),
    mkStat("u5", "Igor Matos", 16, 32, { avg_rating: 7.2 }),
    mkStat("u6", "Caio Bastos", 12, 4),
    mkStat("u7", "Marcos Vinícius", 10, 3),
    mkStat("u8", "Pedro", 8, 2),
  ];

  const weeklyPresence: WeeklyPresence[] = [
    { week_start: "2026-01-05", confirmed: 24 },
    { week_start: "2026-01-12", confirmed: 22 },
  ];

  const defaultProps: ViewProps = {
    org,
    stats,
    totalPeladas: 28,
    totalGoals: 142,
    avgGoals: "5.1",
    year: 2026,
    years: ["2026", "2025", "2024"],
    onYearChange: vi.fn(),
    currentUser: {
      id: "u5",
      name: "Igor Matos",
      username: "igor",
      email: "igor@example.com",
    },
    isAdmin: false,
    onOpenImport: vi.fn(),
    onOpenExport: vi.fn(),
    weeklyPresence,
  };

  const renderView = (
    props: Partial<ViewProps> = {},
    mode: PaletteMode = "light",
  ) =>
    render(
      <ThemeProvider theme={getTheme(mode)}>
        <MemoryRouter>
          <OrganizationStatisticsDesktopView {...defaultProps} {...props} />
        </MemoryRouter>
      </ThemeProvider>,
    );

  beforeEach(() => {
    vi.clearAllMocks();
    clearAvatarCache();

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: () =>
        Promise.resolve(
          new Blob(["test-image-content"], { type: "image/png" }),
        ),
    });

    global.URL.createObjectURL = vi
      .fn()
      .mockReturnValue("blob:http://test-url");
    global.URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("renders desktop view with stats and SecureAvatars for podium and ranking", async () => {
    renderView();

    // Podiums exist
    expect(screen.getAllByText("Rafael Duarte").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Zé Ricardo").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Bruno S.").length).toBeGreaterThan(0);

    // Verify SecureAvatar initiated fetch for players with avatars
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/user/u1/avatar?t=u1-avatar.jpg"),
        expect.anything(),
      );
    });
  });

  it("switches metric tabs properly", () => {
    renderView();

    const assistsTab = screen.getByText("ASSISTÊNCIAS");
    fireEvent.click(assistsTab);
    expect(screen.getAllByText("Léo Prado").length).toBeGreaterThan(0);
  });

  it("renders correctly in dark mode without throwing errors", () => {
    const { container } = renderView({}, "dark");

    expect(screen.getByText("Estatísticas da temporada")).toBeInTheDocument();
    expect(container).toBeInTheDocument();
  });

  it("renders admin import and export buttons with readable contrast against dark header banner in light mode", () => {
    renderView({ isAdmin: true }, "light");

    const importBtn = screen.getByTestId("import-stats-button");
    const exportBtn = screen.getByTestId("export-stats-button");

    expect(window.getComputedStyle(importBtn).color).toBe("rgb(255, 255, 255)");
    expect(window.getComputedStyle(exportBtn).color).toBe("rgb(255, 255, 255)");
  });

  it("displays playersCount in GroupTabsBar instead of stats.length", () => {
    renderView({ playersCount: 82 });

    const rosterTab = screen.getByRole("button", { name: /ELENCO/i });
    expect(rosterTab).toHaveTextContent(/^ELENCO 82$/);
  });

  it("excludes players with fewer than 40% of season peladas (min 2) from Destaques", () => {
    const statsWithOneGameOutlier: OrganizationPlayerStats[] = [
      ...stats,
      mkStat("u9", "Beatriz Teobaldo", 99, 99, {
        peladas_played: 1,
        avg_rating: 9.7,
      }),
      mkStat("u10", "Lucas Raro", 90, 90, {
        peladas_played: 11,
        avg_rating: 9.5,
      }),
    ];

    renderView({ stats: statsWithOneGameOutlier });

    expect(screen.queryByText("Nota média · 9.7")).not.toBeInTheDocument();
    expect(screen.queryByText("Nota média · 9.5")).not.toBeInTheDocument();
    expect(screen.getByText("Nota média · 8.1")).toBeInTheDocument();
    expect(screen.getByText("Artilheiro · 30 gols")).toBeInTheDocument();
    expect(screen.getByText("Garçom · 35 assist.")).toBeInTheDocument();
  });

  it("excludes goalkeepers from Nota média and renders Muralha and Goleiro vencedor highlights", () => {
    const statsWithGks: OrganizationPlayerStats[] = [
      ...stats,
      mkStat("gk1", "Goleiro Azul", 0, 0, {
        player_position: "Goalkeeper",
        peladas_played: 20,
        avg_rating: 9.4,
        gk_matches: 10,
        gk_goals_conceded: 12,
        gk_wins: 6,
      }),
      mkStat("gk2", "Goleiro Verde", 0, 0, {
        player_position: "Goalkeeper",
        peladas_played: 20,
        avg_rating: 8.8,
        gk_matches: 10,
        gk_goals_conceded: 18,
        gk_wins: 8,
      }),
    ];

    renderView({ stats: statsWithGks });

    expect(screen.queryByText("Nota média · 9.4")).not.toBeInTheDocument();
    expect(screen.getByText("Nota média · 8.1")).toBeInTheDocument();
    expect(screen.getByText("Muralha · 1.2 gols/jogo")).toBeInTheDocument();
    expect(
      screen.getByText("Goleiro vencedor · 80% vitórias"),
    ).toBeInTheDocument();
  });
});
