import { describe, expect, it } from "vitest";
import { formatAdminDate } from "./formatAdminDate";

describe("formatAdminDate", () => {
  it("formats day, month, year and time for the locale", () => {
    expect(formatAdminDate("2026-12-24T20:30:00", "pt-BR")).toMatch(
      /24\/12\/2026.*20:30/,
    );
  });

  it("shows a dash when there is no valid date", () => {
    expect(formatAdminDate(null, "pt-BR")).toBe("-");
    expect(formatAdminDate("not a date", "pt-BR")).toBe("-");
  });
});
