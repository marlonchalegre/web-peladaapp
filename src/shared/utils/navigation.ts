import type { NavigateFunction } from "react-router-dom";

/**
 * Navigates back in history when an in-app previous entry exists,
 * otherwise navigates to the provided fallback route.
 */
export function navigateBack(
  navigate: NavigateFunction,
  fallbackPath = "/home",
) {
  const historyIdx = (window.history.state as { idx?: number } | null)?.idx;
  if (typeof historyIdx === "number" && historyIdx > 0) {
    navigate(-1);
  } else {
    navigate(fallbackPath);
  }
}

/**
 * Validates that a redirect query parameter is a safe internal application path
 * and not an open redirect (external URL, protocol-relative, backslash, or CRLF).
 */
export function getSafeRedirectPath(
  redirect: string | null | undefined,
  fallback = "/home",
): string {
  if (!redirect) return fallback;
  // Reject control characters (including tab/CR/LF) and backslashes before URL parsing
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(redirect)) return fallback;
  if (!redirect.startsWith("/") || redirect.startsWith("//")) return fallback;
  try {
    const parsed = new URL(redirect, "http://localhost");
    if (parsed.origin !== "http://localhost") return fallback;
    return redirect;
  } catch {
    return fallback;
  }
}

/**
 * Builds a query string preserving only safe internal redirect targets.
 */
export function buildSafeRedirectQuery(
  redirect: string | null | undefined,
): string {
  const safePath = getSafeRedirectPath(redirect, "");
  return safePath ? `?redirect=${encodeURIComponent(safePath)}` : "";
}
