import type { TFunction } from "i18next";
import type { PeladaFormat } from "../../../shared/api/types";

export const PELADA_FORMAT_MIN_TEAMS: Record<PeladaFormat, number> = {
  round_robin: 2,
  championship_final: 3,
  championship_semis_final: 4,
  winner_stays_on: 2,
};

const FORMAT_DEFAULT_TITLES: Record<PeladaFormat, string> = {
  round_robin: "Pontos Corridos / Rodízio (Padrão)",
  championship_final: "Campeonato: Fase de Grupos + Final",
  championship_semis_final: "Campeonato: Fase de Grupos + Semifinais e Final",
  winner_stays_on: "Quem Ganha Fica / Rei da Quadra",
};

export function getMinTeamsForFormat(
  format?: PeladaFormat | string | null,
): number {
  if (format && format in PELADA_FORMAT_MIN_TEAMS) {
    return PELADA_FORMAT_MIN_TEAMS[format as PeladaFormat];
  }
  return 2;
}

export function getFormatLabel(
  format: PeladaFormat | string | null | undefined,
  t: TFunction,
): string {
  const key = (format || "round_robin") as PeladaFormat;
  const fallback = FORMAT_DEFAULT_TITLES[key] || String(format || "");
  return t(`peladas.formats.${key}.title`, fallback);
}

export function getWizardNextStepLabel(
  _format: PeladaFormat | string | null | undefined,
  t: TFunction,
): string {
  return t("peladas.wizard.next_schedule", "PRÓXIMO: PARTIDAS");
}
