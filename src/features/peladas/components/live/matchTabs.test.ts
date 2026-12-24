import { describe, expect, it } from "vitest";
import { matchTabFromParam } from "./matchTabs";

describe("matchTabFromParam", () => {
  it("opens the tab in the URL, and the match for anything else", () => {
    expect(matchTabFromParam("sumula")).toBe("sumula");
    expect(matchTabFromParam("other")).toBe("live");
    expect(matchTabFromParam(null)).toBe("live");
  });
});
