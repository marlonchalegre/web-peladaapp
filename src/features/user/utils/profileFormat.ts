import type { TFunction } from "i18next";
import type {
  ProfileRecentPelada,
  UserProfileDashboard,
} from "../../../shared/api/endpoints";

export interface ProfileSkillRow {
  label: string;
  value: number | null | undefined;
}

export function buildProfileSkillRows(
  skills: UserProfileDashboard["skills"] | undefined,
  t: TFunction,
): ProfileSkillRow[] {
  return [
    {
      label: t("user.characteristics.passing", "PASSE").toUpperCase(),
      value: skills?.passing,
    },
    {
      label: t("user.characteristics.ball_control", "DOMÍNIO").toUpperCase(),
      value: skills?.ball_control,
    },
    {
      label: t("user.characteristics.velocity", "VELOCIDADE").toUpperCase(),
      value: skills?.velocity,
    },
    {
      label: t("user.characteristics.shooting", "CHUTE").toUpperCase(),
      value: skills?.shooting,
    },
    {
      label: t("user.characteristics.dribbling", "DRIBLE").toUpperCase(),
      value: skills?.dribbling,
    },
    {
      label: t("user.characteristics.defending", "MARCAÇÃO").toUpperCase(),
      value: skills?.defending,
    },
  ];
}

export function calculateSkillAverage(rows: ProfileSkillRow[]): number | null {
  const values = rows.map((s) => s.value).filter((v): v is number => v != null);
  return values.length
    ? values.reduce((a, b) => a + b, 0) / values.length
    : null;
}

export const formatRating = (value: number | null | undefined) =>
  value == null ? "—" : value.toFixed(1).replace(".", ",");

export const formatSkill = (value: number | null | undefined) =>
  value == null ? "—" : value.toFixed(1).replace(".", ",");

// Mirrors api-peladaapp.logic.grade/performance-from-stars so a per-pelada
// score reads on the same 0-10 scale as the average rating.
export const performanceFromStars = (stars: number) => {
  const x = stars;
  if (x <= 1) return 1;
  if (x <= 2) return 1 + 3 * (x - 1);
  if (x <= 3) return 4 + 3 * (x - 2);
  if (x <= 4) return 7 + 2 * (x - 3);
  if (x <= 5) return 9 + 1 * (x - 4);
  return 10;
};

export interface RecentMatchRow {
  id: string;
  date: string;
  group: string;
  desc: string;
  sub: string;
  badge: string | null;
  score: string;
}

export const toRecentMatchRows = (
  peladas: ProfileRecentPelada[] | undefined,
  t?: TFunction,
): RecentMatchRow[] => {
  const goalsLabel = t ? t("common.goals_short", "gols") : "gols";
  const assistsLabel = t ? t("common.assists_short", "assist.") : "assist.";
  const notPlayedLabel = t
    ? t("user.profile.format.didnt_play", "Não jogou")
    : "Não jogou";
  const garcomLabel = t ? t("user.profile.format.garcom", "GARÇOM") : "GARÇOM";

  return (peladas ?? []).map((pelada) => {
    const when = pelada.scheduled_at ? new Date(pelada.scheduled_at) : null;
    const date =
      when && !Number.isNaN(when.getTime())
        ? `${String(when.getDate()).padStart(2, "0")}/${String(
            when.getMonth() + 1,
          ).padStart(2, "0")}`
        : "--";
    const line = pelada.user;
    const championLabel = t
      ? t(
          "user.profile.format.champion",
          `Campeão: ${pelada.champion_team_name}`,
          {
            team: pelada.champion_team_name,
          },
        )
      : `Campeão: ${pelada.champion_team_name}`;
    const placeStr = line?.team_position
      ? t
        ? ` · ${t("user.profile.format.place", `${line.team_position}º lugar`, { place: line.team_position })}`
        : ` · ${line.team_position}º lugar`
      : "";

    const desc = line
      ? `${line.goals} ${goalsLabel} · ${line.assists} ${assistsLabel}`
      : pelada.champion_team_name
        ? championLabel
        : notPlayedLabel;
    const sub = line?.team_name
      ? `${line.team_name}${placeStr}`
      : pelada.location || "";
    const badge = line?.is_mvp ? "MVP" : line?.is_garcom ? garcomLabel : null;
    const score =
      line?.avg_stars != null
        ? formatRating(performanceFromStars(line.avg_stars))
        : "—";
    return {
      id: pelada.id,
      date,
      group: pelada.organization_name,
      desc,
      sub,
      badge,
      score,
    };
  });
};

export function summarizePresence(
  presenceWeeks:
    Array<{ status: "present" | "absent" | "no_game" }> | undefined,
): { streak: number; absentCount: number } {
  let streak = 0;
  let current = 0;
  let absentCount = 0;

  for (const week of presenceWeeks ?? []) {
    if (week.status === "present") {
      current += 1;
      if (current > streak) streak = current;
    } else if (week.status === "absent") {
      current = 0;
      absentCount += 1;
    }
  }

  return { streak, absentCount };
}
