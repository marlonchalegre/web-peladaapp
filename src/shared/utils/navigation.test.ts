import { describe, it, expect, vi, afterEach } from "vitest";
import { navigateBack } from "./navigation";

describe("navigateBack", () => {
  const originalHistoryState = window.history.state;

  afterEach(() => {
    window.history.replaceState(originalHistoryState, "");
  });

  it("navigates -1 when in-app history exists (idx > 0)", () => {
    window.history.replaceState({ idx: 2 }, "");
    const navigate = vi.fn();

    navigateBack(navigate, "/organizations/101");

    expect(navigate).toHaveBeenCalledWith(-1);
  });

  it("navigates to fallbackPath when history idx is 0", () => {
    window.history.replaceState({ idx: 0 }, "");
    const navigate = vi.fn();

    navigateBack(navigate, "/organizations/101");

    expect(navigate).toHaveBeenCalledWith("/organizations/101");
  });

  it("defaults fallbackPath to /home when history state is missing", () => {
    window.history.replaceState(null, "");
    const navigate = vi.fn();

    navigateBack(navigate);

    expect(navigate).toHaveBeenCalledWith("/home");
  });
});
