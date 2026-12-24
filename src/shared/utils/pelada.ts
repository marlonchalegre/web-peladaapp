import type { ChipProps } from "@mui/material";
import type { Pelada } from "../api/endpoints";

/** The screen that matters for a pelada in its current phase. */
export function getPeladaPath(pelada: Pick<Pelada, "id" | "status">): string {
  const base = `/peladas/${pelada.id}`;
  switch (pelada.status) {
    case "attendance":
      return `${base}/attendance`;
    case "voting":
      return `${base}/voting`;
    case "closed":
      return `${base}/results`;
    case "open":
      return base;
    default:
      return `${base}/matches`;
  }
}

export function getPeladaTone(status?: string | null): ChipProps["color"] {
  switch (status) {
    case "running":
      return "success";
    case "attendance":
      return "warning";
    case "open":
      return "info";
    case "voting":
      return "secondary";
    default:
      return "default";
  }
}
