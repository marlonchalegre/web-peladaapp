import { describe, it, expect, vi, afterEach } from "vitest";
import {
  buildSafeRedirectQuery,
  getSafeRedirectPath,
  navigateBack,
} from "./navigation";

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

describe("getSafeRedirectPath", () => {
  it("allows valid relative internal paths", () => {
    expect(getSafeRedirectPath("/join/abc-123")).toBe("/join/abc-123");
    expect(getSafeRedirectPath("/peladas/1?tab=teams")).toBe(
      "/peladas/1?tab=teams",
    );
  });

  it("falls back when redirect is null, undefined, or empty", () => {
    expect(getSafeRedirectPath(null)).toBe("/home");
    expect(getSafeRedirectPath(undefined)).toBe("/home");
    expect(getSafeRedirectPath("")).toBe("/home");
  });

  it("rejects external, protocol-relative, backslash, javascript, and control-char redirects", () => {
    expect(getSafeRedirectPath("https://evil.example.com")).toBe("/home");
    expect(getSafeRedirectPath("//evil.example.com")).toBe("/home");
    expect(getSafeRedirectPath("/\\evil.example.com")).toBe("/home");
    expect(getSafeRedirectPath("/\t/evil.example.com")).toBe("/home");
    expect(getSafeRedirectPath("/\u0000/evil.example.com")).toBe("/home");
    expect(getSafeRedirectPath("javascript:alert(1)")).toBe("/home");
    expect(getSafeRedirectPath("/home\r\nSet-Cookie: a=b")).toBe("/home");
  });
});

describe("buildSafeRedirectQuery", () => {
  it("encodes valid redirect paths and omits unsafe ones", () => {
    expect(buildSafeRedirectQuery("/join/123")).toBe("?redirect=%2Fjoin%2F123");
    expect(buildSafeRedirectQuery("https://evil.example.com")).toBe("");
    expect(buildSafeRedirectQuery("//evil.example.com")).toBe("");
    expect(buildSafeRedirectQuery(null)).toBe("");
  });
});
