import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import PendingReminderSection from "./PendingReminderSection";
import * as exportUtils from "../../utils/exportUtils";
import type { Pelada } from "../../../../shared/api/endpoints";
import type { PlayerWithUser } from "../../hooks/useAttendance";

describe("PendingReminderSection", () => {
  const pelada = {
    id: "p1",
    organization_id: "o1",
    scheduled_at: "2026-05-10T20:00:00Z",
    status: "open",
  } as Pelada;

  const pending = [
    { id: "1", user: { id: "u1", name: "Alice" } },
    { id: "2", user: { id: "u2", name: "Bob" } },
  ] as unknown as PlayerWithUser[];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shares via WhatsApp when onSend is not provided", () => {
    const shareSpy = vi
      .spyOn(exportUtils, "openWhatsAppShare")
      .mockImplementation(() => {});

    render(<PendingReminderSection pelada={pelada} pending={pending} />);
    fireEvent.click(screen.getByTestId("remind-pending-button"));
    expect(shareSpy).toHaveBeenCalled();
  });

  it("calls onSend and shows success or error feedback", async () => {
    const onSend = vi.fn().mockResolvedValueOnce(undefined);
    render(
      <PendingReminderSection
        pelada={pelada}
        pending={pending}
        onSend={onSend}
      />,
    );

    fireEvent.click(screen.getByTestId("remind-pending-button"));
    await waitFor(() => {
      expect(
        screen.getByText("peladas.attendance.desktop.reminder_sent"),
      ).toBeInTheDocument();
    });

    onSend.mockRejectedValueOnce(new Error("fail"));
    fireEvent.click(screen.getByTestId("remind-pending-button"));
    await waitFor(() => {
      expect(
        screen.getByText("peladas.attendance.desktop.reminder_send_error"),
      ).toBeInTheDocument();
    });
  });
});
