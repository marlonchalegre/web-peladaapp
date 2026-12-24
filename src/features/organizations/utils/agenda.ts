import type { Pelada } from "../../../shared/api/endpoints";

const DAY = 24 * 60 * 60 * 1000;
/** What is happening now comes first, then what is next. */
const PHASES = ["running", "attendance", "open", "voting"];

const timeOf = (pelada: Pelada) =>
  pelada.scheduled_at ? new Date(pelada.scheduled_at).getTime() : null;

export const isClosed = (pelada: Pelada) => pelada.status === "closed";

/** Still open more than a day after its date: somebody forgot to close it. */
export function isOverdue(pelada: Pelada, now = Date.now()): boolean {
  const time = timeOf(pelada);
  return !isClosed(pelada) && time !== null && time < now - DAY;
}

/** The pelada a group should be looking at, if there is one. */
export function pickNextPelada(
  peladas: Pelada[],
  now = Date.now(),
): Pelada | undefined {
  return peladas
    .filter(
      (pelada) =>
        PHASES.includes(pelada.status ?? "") && !isOverdue(pelada, now),
    )
    .sort(
      (a, b) =>
        PHASES.indexOf(a.status ?? "") - PHASES.indexOf(b.status ?? "") ||
        (timeOf(a) ?? Infinity) - (timeOf(b) ?? Infinity),
    )[0];
}

/**
 * Groups play on a fixed day: suggest the weekday and time of the latest
 * pelada, on its first free date from now on.
 */
export function suggestNextDate(
  peladas: Pelada[],
  now = Date.now(),
): Date | null {
  const latest = Math.max(
    ...peladas.map(timeOf).filter((time): time is number => time !== null),
  );
  if (!Number.isFinite(latest)) return null;
  const next = new Date(latest);
  do {
    next.setDate(next.getDate() + 7);
  } while (next.getTime() <= now);
  return next;
}

/** Mean number of players in the peladas that were actually played. */
export function averageAttendance(
  entries: { players_count: number }[],
): number | null {
  const played = entries.filter((entry) => entry.players_count > 0);
  if (played.length === 0) return null;
  return Math.round(
    played.reduce((sum, entry) => sum + entry.players_count, 0) / played.length,
  );
}
