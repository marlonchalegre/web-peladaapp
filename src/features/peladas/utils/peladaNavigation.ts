import type { NavigateFunction } from "react-router-dom";

export function redirectByPeladaStatus(
  peladaId: string,
  status: string | null | undefined,
  navigate: NavigateFunction,
  currentPath: string,
): boolean {
  if (status === "attendance" && !currentPath.endsWith("/attendance")) {
    navigate(`/peladas/${peladaId}/attendance`);
    return true;
  }
  if (status === "running" && !currentPath.endsWith("/matches")) {
    navigate(`/peladas/${peladaId}/matches`);
    return true;
  }
  if (status === "voting" && !currentPath.endsWith("/voting")) {
    navigate(`/peladas/${peladaId}/voting`);
    return true;
  }
  if (status === "closed" && !currentPath.endsWith("/results")) {
    navigate(`/peladas/${peladaId}/results`);
    return true;
  }
  return false;
}
