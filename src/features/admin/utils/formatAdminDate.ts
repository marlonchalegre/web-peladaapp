/** Day, month, year and time; a dash when the pelada has no date. */
export function formatAdminDate(
  value: string | null | undefined,
  locale: string,
): string {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
