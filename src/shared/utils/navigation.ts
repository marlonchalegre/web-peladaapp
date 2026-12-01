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
