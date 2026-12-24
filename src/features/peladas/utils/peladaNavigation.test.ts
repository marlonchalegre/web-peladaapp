import { describe, expect, it, vi } from "vitest";
import { redirectByPeladaStatus } from "./peladaNavigation";

describe("redirectByPeladaStatus", () => {
  it("redirects according to pelada status when not already on the target route", () => {
    const navigate = vi.fn();

    expect(
      redirectByPeladaStatus("p1", "attendance", navigate, "/peladas/p1"),
    ).toBe(true);
    expect(navigate).toHaveBeenCalledWith("/peladas/p1/attendance");

    expect(
      redirectByPeladaStatus("p1", "running", navigate, "/peladas/p1"),
    ).toBe(true);
    expect(navigate).toHaveBeenCalledWith("/peladas/p1/matches");

    expect(
      redirectByPeladaStatus("p1", "voting", navigate, "/peladas/p1"),
    ).toBe(true);
    expect(navigate).toHaveBeenCalledWith("/peladas/p1/voting");

    expect(
      redirectByPeladaStatus("p1", "closed", navigate, "/peladas/p1"),
    ).toBe(true);
    expect(navigate).toHaveBeenCalledWith("/peladas/p1/results");
  });

  it("does not redirect when already on target route or status is open/null", () => {
    const navigate = vi.fn();
    expect(
      redirectByPeladaStatus(
        "p1",
        "attendance",
        navigate,
        "/peladas/p1/attendance",
      ),
    ).toBe(false);
    expect(redirectByPeladaStatus("p1", "open", navigate, "/peladas/p1")).toBe(
      false,
    );
    expect(redirectByPeladaStatus("p1", null, navigate, "/peladas/p1")).toBe(
      false,
    );
    expect(navigate).not.toHaveBeenCalled();
  });
});
