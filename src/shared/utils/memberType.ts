import { type Player } from "../api/types";

export type BaseMemberType = "mensalista" | "diarista" | "convidado";

/**
 * Checks whether a player member type is considered a monthly member (mensalista or mensalista_temporario).
 */
export function isMensalista(memberType?: string | null): boolean {
  return memberType === "mensalista" || memberType === "mensalista_temporario";
}

/**
 * Maps a player's member_type (including temporary variants) to its base category.
 */
export function normalizeMemberType(
  memberType?: Player["member_type"] | string | null,
): BaseMemberType {
  if (isMensalista(memberType)) return "mensalista";
  if (memberType === "diarista" || memberType === "diarista_temporario") {
    return "diarista";
  }
  return "convidado";
}
