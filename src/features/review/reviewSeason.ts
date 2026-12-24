/**
 * Year whose review is on offer: from December, when the season is ending,
 * until the end of January. Null for the rest of the year.
 */
export function reviewYearOn(date: Date): number | null {
  if (date.getMonth() === 11) return date.getFullYear();
  return date.getMonth() === 0 ? date.getFullYear() - 1 : null;
}

export const reviewPath = (year: number) => `/year-review/${year}`;
