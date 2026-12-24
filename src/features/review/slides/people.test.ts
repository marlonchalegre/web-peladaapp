import { describe, expect, it, vi } from "vitest";
import type { Stage } from "../../../shared/share/stage";
import { drawPeople } from "./people";

/** Every letter is half as wide as the text is tall. */
const widthOf = (text: string, size: number) => text.length * size * 0.5;

const drawnOn = (rowHeight: number, name: string) => {
  const line = vi.fn();
  const stage = {
    ctx: { beginPath: vi.fn(), roundRect: vi.fn(), fill: vi.fn() },
    line,
    at: () => 1,
    count: (value: number) => value,
    measure: (text: string, type: { size: number }) => widthOf(text, type.size),
    fit: (text: string, type: { size: number }, room: number) => ({
      ...type,
      size: Math.min(type.size, (type.size * room) / widthOf(text, type.size)),
    }),
    shorten: (text: string, type: { size: number }, room: number) =>
      widthOf(text, type.size) <= room + 0.01 ? text : "cut",
  } as unknown as Stage;
  drawPeople(
    stage,
    [{ user_id: "u2", name, value: 42, unit: "%", detail: "8 de 19" }],
    new Map(),
    {
      ink: "#000",
      bar: "#fff",
      figure: "#000",
      avatar: { background: "#000", text: "#fff" },
    },
    { top: 0, bottom: rowHeight, longest: 42, delay: 0 },
  );
  return line.mock.calls.map(([text]) => text as string);
};

vi.mock("../../../shared/share/loadAvatar", () => ({ drawAvatar: vi.fn() }));

describe("drawPeople", () => {
  it.each([120, 174, 230, 400])(
    "keeps a common full name whole on a row %i tall",
    (rowHeight) => {
      expect(drawnOn(rowHeight, "Wesley Nogueira Prado")).toContain(
        "Wesley Nogueira Prado",
      );
    },
  );

  it("cuts only a name too long even for the smallest size", () => {
    expect(
      drawnOn(230, "Maria Aparecida dos Santos Albuquerque Neta"),
    ).toContain("cut");
  });
});
