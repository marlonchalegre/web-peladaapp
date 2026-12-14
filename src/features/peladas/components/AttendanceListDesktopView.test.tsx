import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ComponentProps } from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AttendanceListDesktopView from "./AttendanceListDesktopView";
import { ThemeProvider } from "@mui/material";
import { getTheme } from "../../../lib/theme";
import type { Pelada, User } from "../../../shared/api/endpoints";
import type { PlayerWithUser } from "../hooks/useAttendance";

const { mockOpenWhatsAppShare } = vi.hoisted(() => ({
  mockOpenWhatsAppShare: vi.fn(),
}));

vi.mock("../utils/exportUtils", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../utils/exportUtils")>();
  return {
    ...actual,
    openWhatsAppShare: mockOpenWhatsAppShare,
  };
});

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: string | Record<string, unknown>) => {
      if (typeof opts === "object" && opts?.players) {
        return `${key}:${String(opts.players)}`;
      }
      return key;
    },
  }),
}));

const mockPelada: Pelada = {
  id: "pelada-1",
  organization_id: "org-1",
  organization_name: "Peladeiros FC",
  scheduled_at: "2026-09-25T19:00:00Z",
  status: "attendance",
  max_players: 14,
} as Pelada;

const mockConfirmed: PlayerWithUser[] = [
  {
    id: "p1",
    organization_id: "org-1",
    pelada_id: "pelada-1",
    user_id: "u1",
    member_type: "mensalista",
    attendance_status: "confirmed",
    user: {
      id: "u1",
      name: "Neymar Jr",
      username: "neymar",
      position: "striker",
    } as unknown as User,
  } as PlayerWithUser,
  {
    id: "p2",
    organization_id: "org-1",
    pelada_id: "pelada-1",
    user_id: "u2",
    member_type: "diarista",
    attendance_status: "confirmed",
    user: {
      id: "u2",
      name: "Alisson Becker",
      username: "alisson",
      position: "goalkeeper",
    } as unknown as User,
  } as PlayerWithUser,
];

const mockWaitlist: PlayerWithUser[] = [
  {
    id: "p3",
    organization_id: "org-1",
    pelada_id: "pelada-1",
    user_id: "u3",
    member_type: "convidado",
    attendance_status: "waitlist",
    user: {
      id: "u3",
      name: "Casemiro",
      username: "casemiro",
      position: "midfielder",
    } as unknown as User,
  } as PlayerWithUser,
];

const defaultProps: ComponentProps<typeof AttendanceListDesktopView> = {
  pelada: mockPelada,
  confirmed: mockConfirmed,
  waitlist: mockWaitlist,
  declined: [],
  pending: [],
  currentPlayerAsPlayer: mockConfirmed[0],
  currentUser: {
    id: "u1",
    name: "Neymar Jr",
    username: "neymar",
    email: "neymar@test.com",
    admin_orgs: ["org-1"],
  } as User,
  isAdmin: true,
  onUpdateAttendance: vi.fn(),
  onUpdatePlayerAttendance: vi.fn(),
  onCloseAttendance: vi.fn(),
  dayNumber: 25,
  weekday: "Sex",
  month: "Set",
  timeStr: "19:00",
  locationStr: "Arena Central",
  maxPlayers: 14,
  diaristaPrice: 25,
};

describe("AttendanceListDesktopView", () => {
  it("renders correctly in light mode", () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={getTheme("light")}>
          <AttendanceListDesktopView {...defaultProps} />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText("Neymar Jr")).toBeInTheDocument();
    expect(screen.getByText("Alisson Becker")).toBeInTheDocument();
    expect(screen.getByText("Arena Central")).toBeInTheDocument();
    expect(
      screen.getByText("peladas.attendance.desktop.spots_label"),
    ).toBeInTheDocument();
  });

  it("renders correctly in dark mode without styling or contrast regressions", () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={getTheme("dark")}>
          <AttendanceListDesktopView {...defaultProps} />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText("Neymar Jr")).toBeInTheDocument();
    expect(screen.getByText("Alisson Becker")).toBeInTheDocument();
    expect(
      screen.getByText(/peladas\.attendance\.desktop\.waitlist_section/),
    ).toBeInTheDocument();
    expect(
      screen.getByText("peladas.attendance.desktop.daily_fees_title"),
    ).toBeInTheDocument();
  });

  it("formats mensalista_temporario as mensalista and does not render daily fee payment button", () => {
    const tempMensalistaConfirmed: PlayerWithUser[] = [
      {
        id: "p4",
        organization_id: "org-1",
        pelada_id: "pelada-1",
        user_id: "u4",
        member_type: "mensalista_temporario",
        attendance_status: "confirmed",
        user: {
          id: "u4",
          name: "Jorge Batista",
          username: "jorge",
          position: "striker",
        } as unknown as User,
      } as PlayerWithUser,
    ];

    render(
      <MemoryRouter>
        <ThemeProvider theme={getTheme("light")}>
          <AttendanceListDesktopView
            {...defaultProps}
            confirmed={tempMensalistaConfirmed}
          />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText("Jorge Batista")).toBeInTheDocument();
    expect(
      screen.getByText("COMMON.MEMBER_TYPES.MENSALISTA"),
    ).toBeInTheDocument();
    expect(
      screen.queryByTitle("peladas.attendance.desktop.mark_daily_paid"),
    ).not.toBeInTheDocument();
  });

  it("handles player with undefined member_type defaulting to diarista and showing daily fee payment button", () => {
    const undefinedMemberTypeConfirmed: PlayerWithUser[] = [
      {
        id: "p5",
        organization_id: "org-1",
        pelada_id: "pelada-1",
        user_id: "u5",
        attendance_status: "confirmed",
        user: {
          id: "u5",
          name: "Unknown Player",
          username: "unknown",
          position: "striker",
        } as unknown as User,
      } as PlayerWithUser,
    ];

    render(
      <MemoryRouter>
        <ThemeProvider theme={getTheme("light")}>
          <AttendanceListDesktopView
            {...defaultProps}
            confirmed={undefinedMemberTypeConfirmed}
            diaristaPrice={30}
          />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText("Unknown Player")).toBeInTheDocument();
    expect(
      screen.getByText("COMMON.MEMBER_TYPES.DIARISTA"),
    ).toBeInTheDocument();
    expect(
      screen.getByTitle("peladas.attendance.desktop.mark_daily_paid"),
    ).toBeInTheDocument();
  });

  it("renders waitlist info indicating awaiting organizer approval instead of auto-enter", () => {
    const { container } = render(
      <MemoryRouter>
        <ThemeProvider theme={getTheme("light")}>
          <AttendanceListDesktopView
            {...defaultProps}
            waitlist={[
              {
                id: "w1",
                organization_id: "org-1",
                pelada_id: "pelada-1",
                user_id: "u-w1",
                member_type: "diarista",
                attendance_status: "waitlist",
                user: {
                  id: "u-w1",
                  name: "Waitlist Player",
                  username: "waitlistplayer",
                  position: "midfielder",
                } as unknown as User,
              } as PlayerWithUser,
            ]}
          />
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/peladas\.attendance\.desktop\.waitlist_auto_info/),
    ).toBeInTheDocument();
    expect(container.textContent).not.toContain(
      "automaticamente se alguém sair",
    );
  });

  it("renders mark-as-paid button for unpaid diarista with MARCAR COMO PAGO label", () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={getTheme("light")}>
          <AttendanceListDesktopView {...defaultProps} diaristaPrice={21.5} />
        </ThemeProvider>
      </MemoryRouter>,
    );

    const payButton = screen.getByTestId("mark-as-paid-button");
    expect(payButton).toBeInTheDocument();
    expect(payButton.textContent).toContain(
      "R$ 21.5 · peladas.attendance.desktop.charge",
    );
  });

  const renderDesktopView = (
    overrides: Partial<ComponentProps<typeof AttendanceListDesktopView>> = {},
  ) =>
    render(
      <MemoryRouter>
        <ThemeProvider theme={getTheme("light")}>
          <AttendanceListDesktopView {...defaultProps} {...overrides} />
        </ThemeProvider>
      </MemoryRouter>,
    );

  const makePendingPlayer = (
    id: string,
    name: string,
    member_type: PlayerWithUser["member_type"],
  ): PlayerWithUser =>
    ({
      id,
      organization_id: "org-1",
      pelada_id: "pelada-1",
      user_id: `u-${id}`,
      member_type,
      attendance_status: "pending",
      user: { id: `u-${id}`, name } as unknown as User,
    }) as PlayerWithUser;

  it("counts only pending mensalistas (and mensalista_temporario) in the pending reminders card", () => {
    const pendingPlayers: PlayerWithUser[] = [
      makePendingPlayer("pm1", "Mensalista 1", "mensalista"),
      makePendingPlayer("pm2", "Mensalista Temp", "mensalista_temporario"),
      makePendingPlayer("pd1", "Diarista 1", "diarista"),
      makePendingPlayer("pc1", "Convidado 1", "convidado"),
    ];

    renderDesktopView({ pending: pendingPlayers });

    const pendingHeader = screen.getByText(
      /peladas\.attendance\.desktop\.pending_section/,
    );
    expect(pendingHeader.textContent).toContain("· 2");
    expect(pendingHeader.textContent).not.toContain("· 4");
  });

  it("shows collected daily fees amount and hides WhatsApp charge button when all daily players paid", () => {
    renderDesktopView({
      diaristaPrice: 43,
      peladaTransactions: [
        {
          id: "tx-1",
          organization_id: "org-1",
          pelada_id: "pelada-1",
          player_id: "p2",
          amount: 43,
          type: "income",
          category: "diarista_fee",
          status: "paid",
          payment_date: "2026-09-25",
        },
      ],
    });

    expect(screen.getByTestId("daily-fees-paid-amount").textContent).toBe(
      "R$ 43",
    );
    expect(
      screen.queryByText("peladas.attendance.desktop.charge_whatsapp_count"),
    ).not.toBeInTheDocument();
  });

  it("shows WhatsApp charge button when there are unpaid daily players", () => {
    renderDesktopView({ diaristaPrice: 43 });

    expect(screen.getByTestId("daily-fees-paid-amount").textContent).toBe(
      "R$ 0",
    );
    expect(
      screen.getByText("peladas.attendance.desktop.charge_whatsapp_count"),
    ).toBeInTheDocument();
  });

  it("hides financial data and payment controls for non-admin users", () => {
    renderDesktopView({ isAdmin: false });

    expect(
      screen.queryByText("peladas.attendance.desktop.daily_fees_title"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("daily-fees-paid-amount"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("peladas.attendance.desktop.payment_col"),
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("mark-as-paid-button")).not.toBeInTheDocument();
  });

  describe("pending reminders action", () => {
    beforeEach(() => {
      mockOpenWhatsAppShare.mockReset();
    });

    it("calls onSendReminder when admin and waha_enabled", async () => {
      const mockOnSendReminder = vi.fn().mockResolvedValueOnce(undefined);
      const pendingPlayers: PlayerWithUser[] = [
        makePendingPlayer("pm1", "Mensalista 1", "mensalista"),
        makePendingPlayer("pm2", "Mensalista 2", "mensalista_temporario"),
      ];

      renderDesktopView({
        isAdmin: true,
        pelada: { ...mockPelada, waha_enabled: true },
        pending: pendingPlayers,
        onSendReminder: mockOnSendReminder,
      });

      const remindBtn = screen.getByRole("button", {
        name: "peladas.attendance.desktop.remind_button_count",
      });
      fireEvent.click(remindBtn);

      await waitFor(() => {
        expect(mockOnSendReminder).toHaveBeenCalledTimes(1);
      });

      expect(mockOpenWhatsAppShare).not.toHaveBeenCalled();
      expect(
        screen.getByText("peladas.attendance.desktop.reminder_sent"),
      ).toBeInTheDocument();
    });

    it("falls back to WhatsApp share listing pending mensalistas when waha_enabled is false", () => {
      const mockOnSendReminder = vi.fn();
      const pendingPlayers: PlayerWithUser[] = [
        makePendingPlayer("pm1", "Mensalista 1", "mensalista"),
        makePendingPlayer("pd1", "Diarista 1", "diarista"),
      ];

      renderDesktopView({
        isAdmin: true,
        pelada: { ...mockPelada, waha_enabled: false },
        pending: pendingPlayers,
        onSendReminder: mockOnSendReminder,
      });

      const remindBtn = screen.getByRole("button", {
        name: "peladas.attendance.desktop.remind_button_count",
      });
      fireEvent.click(remindBtn);

      expect(mockOnSendReminder).not.toHaveBeenCalled();
      expect(mockOpenWhatsAppShare).toHaveBeenCalledTimes(1);
      const sharedMessage = mockOpenWhatsAppShare.mock.calls[0][0] as string;
      expect(sharedMessage).toContain("• Mensalista 1");
      expect(sharedMessage).not.toContain("Diarista 1");
    });
  });
});
