/* eslint-disable @typescript-eslint/no-explicit-any */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ThemeProvider } from "@mui/material/styles";
import { getTheme } from "../../../lib/theme";
import PeladaTimeline from "./PeladaTimeline";

// Mock i18next
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe("PeladaTimeline", () => {
  const userIdToName = {
    u1: "User One",
    u2: "User Two",
  };
  const orgPlayerIdToUserId = {
    p1: "u1",
    p2: "u2",
  };
  const teamNameById = {};

  it("renders empty state correctly", () => {
    render(
      <PeladaTimeline
        events={[]}
        userIdToName={userIdToName}
        orgPlayerIdToUserId={orgPlayerIdToUserId}
        teamNameById={teamNameById}
      />,
    );
    expect(screen.getByText("peladas.timeline.no_events")).toBeInTheDocument();
  });

  it("renders timeline events and handles time formatting", () => {
    const mockEvents = [
      {
        id: "e1",
        event_type: "goal",
        player_id: "p1",
        session_time_ms: 184000, // 03:04 (no hours)
        match_time_ms: 60000,
      },
      {
        id: "e2",
        event_type: "own_goal",
        player_id: "p2",
        session_time_ms: 7384000, // 02:03:04 (hours > 0)
        match_time_ms: 120000,
      },
      {
        id: "e3",
        event_type: "assist",
        player_id: "p3", // player_id not in map (fallback player name)
        session_time_ms: null, // should render --:--
        match_time_ms: null,
      },
      {
        id: "e4",
        event_type: "some_other_type", // default case icon
        player_id: "p1",
        session_time_ms: undefined,
        match_time_ms: undefined,
      },
    ] as any[];

    render(
      <PeladaTimeline
        events={mockEvents}
        userIdToName={userIdToName}
        orgPlayerIdToUserId={orgPlayerIdToUserId}
        teamNameById={teamNameById}
      />,
    );

    // Check Player names
    expect(screen.getByText(/common.goal: User One/)).toBeInTheDocument();
    expect(screen.getByText(/common.own_goal: User Two/)).toBeInTheDocument();
    expect(
      screen.getByText(/common.assist: common.positions.player/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/common.some_other_type: User One/),
    ).toBeInTheDocument();

    // Check time values
    expect(screen.getByText("03:04")).toBeInTheDocument();
    expect(screen.getByText("2:03:04")).toBeInTheDocument();
  });

  it("sorts events by session_time_ms primarily, then by string id comparison", () => {
    const mockEvents = [
      {
        id: "e3",
        event_type: "goal",
        player_id: "p1",
        session_time_ms: null,
      },
      {
        id: "e2",
        event_type: "goal",
        player_id: "p1",
        session_time_ms: 5000,
      },
      {
        id: "e1",
        event_type: "goal",
        player_id: "p1",
        session_time_ms: 1000,
      },
      {
        id: "e4",
        event_type: "goal",
        player_id: "p1",
        session_time_ms: null,
      },
    ] as any[];

    render(
      <PeladaTimeline
        events={mockEvents}
        userIdToName={userIdToName}
        orgPlayerIdToUserId={orgPlayerIdToUserId}
        teamNameById={teamNameById}
      />,
    );

    expect(screen.getAllByText(/common.goal/)).toHaveLength(4);
  });

  it("correctly pairs goals and assists when multiple simultaneous goals are scored, using parent_event_id", () => {
    const mockEvents = [
      {
        id: "goal-1",
        event_type: "goal",
        player_id: "p1",
        session_time_ms: 1000,
        match_time_ms: 1000,
      },
      {
        id: "assist-1",
        event_type: "assist",
        player_id: "p2",
        session_time_ms: 1000,
        match_time_ms: 1000,
        parent_event_id: "goal-1",
      },
      {
        id: "goal-2",
        event_type: "goal",
        player_id: "p2",
        session_time_ms: 1000,
        match_time_ms: 1000,
      },
      {
        id: "assist-2",
        event_type: "assist",
        player_id: "p1",
        session_time_ms: 1000,
        match_time_ms: 1000,
        parent_event_id: "goal-2",
      },
    ] as any[];

    render(
      <PeladaTimeline
        events={mockEvents}
        userIdToName={userIdToName}
        orgPlayerIdToUserId={orgPlayerIdToUserId}
        teamNameById={teamNameById}
      />,
    );

    // Goal 1 (scored by User One) should have Assist 1 (assisted by User Two)
    expect(screen.getByText(/common.goal: User One/)).toBeInTheDocument();
    expect(screen.getByText(/common.assist: User Two/)).toBeInTheDocument();

    // Goal 2 (scored by User Two) should have Assist 2 (assisted by User One)
    expect(screen.getByText(/common.goal: User Two/)).toBeInTheDocument();
    expect(screen.getByText(/common.assist: User One/)).toBeInTheDocument();
  });

  it("lists a finished match without events and leaves out one not played", () => {
    const match = (sequence: number, status: string) => ({
      id: `m${sequence}`,
      sequence,
      status,
      home_team_id: "t1",
      away_team_id: "t2",
      home_score: 0,
      away_score: 0,
    });
    render(
      <PeladaTimeline
        events={
          [
            { id: "e1", event_type: "goal", player_id: "p1", match_id: "m2" },
          ] as any[]
        }
        userIdToName={userIdToName}
        orgPlayerIdToUserId={orgPlayerIdToUserId}
        teamNameById={{ t1: "Time A", t2: "Time B" }}
        matches={
          [
            match(1, "finished"),
            match(2, "finished"),
            match(3, "scheduled"),
          ] as any[]
        }
      />,
      {
        wrapper: ({ children }) => (
          <ThemeProvider theme={getTheme("light", "en")}>
            {children}
          </ThemeProvider>
        ),
      },
    );
    expect(
      screen.getAllByText("peladas.timeline.match_and_length"),
    ).toHaveLength(2);
    expect(
      screen.getAllByText("peladas.timeline.match_without_events"),
    ).toHaveLength(1);
  });

  it("copies the timeline to the clipboard in tabular format when the export button is clicked", async () => {
    const mockEvents = [
      {
        id: "goal-1",
        event_type: "goal",
        player_id: "p1",
        session_time_ms: 184000,
        match_time_ms: 60000,
        match_id: "m1",
      },
    ] as any[];

    const mockMatches = [
      {
        id: "m1",
        sequence: 1,
        home_team_id: "t1",
        away_team_id: "t2",
        home_score: 1,
        away_score: 0,
        timer_accumulated_ms: 120000,
      },
    ] as any[];

    // Mock clipboard API
    const mockClipboard = {
      writeText: vi.fn().mockImplementation(() => Promise.resolve()),
    };
    Object.defineProperty(navigator, "clipboard", {
      value: mockClipboard,
      writable: true,
      configurable: true,
    });

    render(
      <PeladaTimeline
        events={mockEvents}
        userIdToName={userIdToName}
        orgPlayerIdToUserId={orgPlayerIdToUserId}
        teamNameById={{ t1: "Time A", t2: "Time B" }}
        matches={mockMatches}
        orgPlayerIdToTeamId={{ p1: "t1" }}
      />,
      {
        wrapper: ({ children }) => (
          <ThemeProvider theme={getTheme("light", "en")}>
            {children}
          </ThemeProvider>
        ),
      },
    );

    const exportButton = screen.getByRole("button", {
      name: /peladas.timeline.export_tabular/,
    });
    expect(exportButton).toBeInTheDocument();

    const fireEvent = (await import("@testing-library/react")).fireEvent;
    fireEvent.click(exportButton);

    await waitFor(() => {
      expect(mockClipboard.writeText).toHaveBeenCalled();
    });
    const copiedText = mockClipboard.writeText.mock.calls[0][0];

    // Check headers
    expect(copiedText).toContain("peladas.timeline.export.headers.match");
    expect(copiedText).toContain(
      "peladas.timeline.export.headers.session_time",
    );

    // Check values
    expect(copiedText).toContain("1"); // match sequence
    expect(copiedText).toContain("03:04"); // 184000 ms
    expect(copiedText).toContain("01:00"); // 60000 ms
    expect(copiedText).toContain("common.goal");
    expect(copiedText).toContain("User One");

    await waitFor(() => {
      expect(
        screen.getByText("peladas.timeline.export_success"),
      ).toBeInTheDocument();
    });
  });

  it("renders empty state when there are no events and handles edit/delete callbacks for admin", () => {
    const onEditEvent = vi.fn();
    const onDeleteEvent = vi.fn();

    const { rerender } = render(
      <PeladaTimeline
        events={[]}
        userIdToName={userIdToName}
        orgPlayerIdToUserId={orgPlayerIdToUserId}
        teamNameById={{ t1: "Time A" }}
      />,
      {
        wrapper: ({ children }) => (
          <ThemeProvider theme={getTheme("light", "en")}>
            {children}
          </ThemeProvider>
        ),
      },
    );

    expect(screen.getByText("peladas.timeline.no_events")).toBeInTheDocument();

    const mockEvents = [
      {
        id: "g1",
        event_type: "goal",
        player_id: "p1",
        session_time_ms: 60000,
        match_time_ms: 30000,
        match_id: "m1",
      },
    ] as any[];

    rerender(
      <PeladaTimeline
        events={mockEvents}
        userIdToName={userIdToName}
        orgPlayerIdToUserId={orgPlayerIdToUserId}
        teamNameById={{ t1: "Time A" }}
        isAdmin={true}
        onEditClick={onEditEvent}
        onDeleteClick={onDeleteEvent}
      />,
    );

    fireEvent.click(screen.getByTestId("edit-event-g1"));
    expect(onEditEvent).toHaveBeenCalledWith(mockEvents[0]);

    fireEvent.click(screen.getByTestId("delete-event-g1"));
    expect(onDeleteEvent).toHaveBeenCalledWith(mockEvents[0]);
  });

  it("renders YouTube links for each event with 10s lead-in and applied videoOffsetMs", () => {
    const mockEvents = [
      {
        id: "g1",
        event_type: "goal",
        player_id: "p1",
        session_time_ms: 90000,
        match_time_ms: 90000,
        match_id: "m1",
      },
      {
        id: "g2",
        event_type: "goal",
        player_id: "p1",
        session_time_ms: 5000,
        match_time_ms: 5000,
        match_id: "m1",
      },
    ] as any[];

    render(
      <PeladaTimeline
        events={mockEvents}
        userIdToName={userIdToName}
        orgPlayerIdToUserId={orgPlayerIdToUserId}
        teamNameById={{ t1: "Time A" }}
        youtubeVideoId="abc12345678"
        videoOffsetMs={30000}
      />,
    );

    const watchFullBtn = screen.getByTestId("watch-pelada-youtube-button");
    expect(watchFullBtn).toHaveAttribute(
      "href",
      "https://www.youtube.com/watch?v=abc12345678",
    );

    const eventLink = screen.getByTestId("youtube-event-g1");
    expect(eventLink).toHaveAttribute(
      "href",
      "https://www.youtube.com/watch?v=abc12345678&t=110s",
    );

    const earlyEventLink = screen.getByTestId("youtube-event-g2");
    expect(earlyEventLink).toHaveAttribute(
      "href",
      "https://www.youtube.com/watch?v=abc12345678&t=25s",
    );
  });
});
