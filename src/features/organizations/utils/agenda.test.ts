import { describe, expect, it } from "vitest";
import type { Pelada } from "../../../shared/api/endpoints";
import {
  averageAttendance,
  isOverdue,
  pickNextPelada,
  suggestNextDate,
} from "./agenda";

const NOW = new Date("2026-12-23T12:00:00").getTime();
const pelada = (id: string, status: string, at: string | null): Pelada =>
  ({ id, status, scheduled_at: at, organization_id: "o1" }) as Pelada;

describe("agenda", () => {
  it("calls a pelada overdue only when it is open and a day has passed", () => {
    expect(isOverdue(pelada("a", "open", "2026-12-20T20:00:00"), NOW)).toBe(
      true,
    );
    expect(isOverdue(pelada("b", "running", "2026-12-23T08:00:00"), NOW)).toBe(
      false,
    );
    expect(isOverdue(pelada("c", "closed", "2026-12-01T20:00:00"), NOW)).toBe(
      false,
    );
    expect(isOverdue(pelada("d", "open", null), NOW)).toBe(false);
  });

  it("puts what is running before what is next, and the nearest date first", () => {
    const later = pelada("later", "attendance", "2027-01-06T20:00:00");
    const next = pelada("next", "attendance", "2026-12-30T20:00:00");
    const running = pelada("running", "running", "2026-12-23T11:00:00");

    expect(pickNextPelada([later, next, running], NOW)?.id).toBe("running");
    expect(pickNextPelada([later, next], NOW)?.id).toBe("next");
  });

  it("does not offer a forgotten or closed pelada as the next one", () => {
    const forgotten = pelada("old", "attendance", "2026-11-01T20:00:00");
    const closed = pelada("closed", "closed", "2026-12-23T20:00:00");

    expect(pickNextPelada([forgotten, closed], NOW)).toBeUndefined();
  });

  it("suggests the same weekday and time, on the first free date ahead", () => {
    const date = suggestNextDate(
      [
        pelada("a", "closed", "2026-12-02T20:30:00"),
        pelada("b", "closed", "2026-12-09T20:30:00"),
      ],
      NOW,
    );

    expect(date).toEqual(new Date("2026-12-23T20:30:00"));
    expect(suggestNextDate([], NOW)).toBeNull();
  });

  it("averages only the peladas that had players", () => {
    const entries = [20, 0, 17].map((players_count) => ({ players_count }));

    expect(averageAttendance(entries)).toBe(19);
    expect(averageAttendance([{ players_count: 0 }])).toBeNull();
  });
});
