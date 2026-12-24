import { getInitials } from "../../../shared/utils/initials";
import type { SlideContext } from "./types";

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";
export const initialsOf = (name: string) => getInitials(name, "?");

export const oneDecimal = (value: number, locale: string) =>
  new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value);

export const longDate = (iso: string, locale: string) =>
  new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "long" });

export const monthInitial = (month: number, locale: string) =>
  new Date(2026, month - 1, 15)
    .toLocaleDateString(locale, { month: "short" })
    .charAt(0)
    .toUpperCase();

/** Time on the pitch in the unit that reads best. */
export function playingTime(
  minutes: number,
  t: SlideContext["t"],
): { value: number; label: string } {
  const hours = Math.floor(minutes / 60);
  return hours >= 2
    ? { value: hours, label: t("review.games.hours", { count: hours }) }
    : { value: minutes, label: t("review.games.minutes", { count: minutes }) };
}

export interface PileSpot {
  x: number;
  y: number;
  radius: number;
}

/**
 * Where each ball of a heap rests: rows from the floor up, every other one
 * half a ball to the side. The balls shrink until the heap fits the box.
 */
export function pileOfBalls(
  count: number,
  width: number,
  height: number,
): PileSpot[] {
  if (count <= 0) return [];
  const rowsFor = (radius: number) => {
    const wide = Math.max(1, Math.floor(width / (radius * 2)));
    const sizes: number[] = [];
    for (let left = count; left > 0; left -= sizes[sizes.length - 1])
      sizes.push(
        Math.min(left, sizes.length % 2 ? Math.max(1, wide - 1) : wide),
      );
    return sizes;
  };
  const heightFor = (radius: number, rows: number) =>
    radius * 2 + (rows - 1) * radius * Math.sqrt(3);
  let radius = 105;
  while (radius > 12 && heightFor(radius, rowsFor(radius).length) > height)
    radius -= 1;
  return rowsFor(radius).flatMap((size, row) =>
    Array.from({ length: size }, (_, index) => ({
      radius,
      x: width / 2 + (index - (size - 1) / 2) * radius * 2,
      y: height - radius - row * radius * Math.sqrt(3),
    })),
  );
}
