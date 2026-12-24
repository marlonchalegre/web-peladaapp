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
      label: t("user.characteristics.passing", "PASSE"),
      value: skills?.passing,
    },
    {
      label: t("user.characteristics.ball_control", "DOMÍNIO"),
      value: skills?.ball_control,
    },
    {
      label: t("user.characteristics.velocity", "VELOCIDADE"),
      value: skills?.velocity,
    },
    {
      label: t("user.characteristics.shooting", "CHUTE"),
      value: skills?.shooting,
    },
    {
      label: t("user.characteristics.dribbling", "DRIBLE"),
      value: skills?.dribbling,
    },
    {
      label: t("user.characteristics.defending", "MARCAÇÃO"),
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
  t: TFunction,
): RecentMatchRow[] =>
  (peladas ?? []).map((pelada) => {
    const when = pelada.scheduled_at ? new Date(pelada.scheduled_at) : null;
    const date =
      when && !Number.isNaN(when.getTime())
        ? `${String(when.getDate()).padStart(2, "0")}/${String(
            when.getMonth() + 1,
          ).padStart(2, "0")}`
        : "--";
    const line = pelada.user;

    let desc = t("user.profile.format.didnt_play", "Não jogou");
    if (line) {
      desc = [
        t("user.profile.format.goals", { count: line.goals }),
        t("user.profile.format.assists", { count: line.assists }),
      ].join(" · ");
    } else if (pelada.champion_team_name) {
      desc = t("user.profile.format.champion", {
        team: pelada.champion_team_name,
      });
    }

    const place = line?.team_position
      ? t("user.profile.format.place", { place: line.team_position })
      : null;
    const sub = line?.team_name
      ? [line.team_name, place].filter(Boolean).join(" · ")
      : pelada.location || "";

    let badge: string | null = null;
    if (line?.is_mvp) badge = t("user.profile.format.mvp", "Craque");
    else if (line?.is_garcom) badge = t("user.profile.format.garcom", "Garçom");

    return {
      id: pelada.id,
      date,
      group: pelada.organization_name,
      desc,
      sub,
      badge,
      score: formatRating(line?.score),
    };
  });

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
