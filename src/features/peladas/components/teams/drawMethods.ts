import type { TFunction } from "i18next";
import type { DrawAlgorithm } from "../../../../shared/api/endpoints";

export interface DrawMethod {
  id: DrawAlgorithm;
  name: string;
  description: string;
}

/** The ways to split the confirmed players, named by what they do. */
export function getDrawMethods(t: TFunction): DrawMethod[] {
  return (
    [
      "classic",
      "gemini",
      "gpt",
      "balanced",
      "arrival_fifo",
      "arrival_first_balanced",
    ] as const
  ).map((id) => ({
    id,
    name: t(`peladas.detail.draw.algorithm.${id}.name`),
    description: t(`peladas.detail.draw.algorithm.${id}.description`),
  }));
}
