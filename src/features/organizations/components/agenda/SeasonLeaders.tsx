import { Box, Button, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { OrganizationPlayerStats } from "../../../../shared/api/endpoints";
import { SecureAvatar } from "../../../../shared/components/SecureAvatar";
import Section from "../../../../shared/components/layout/Section";
import { getInitials } from "../../../../shared/utils/initials";

interface SeasonLeadersProps {
  orgId: string;
  stats: OrganizationPlayerStats[];
  userId?: string;
}

const best = (
  stats: OrganizationPlayerStats[],
  metric: "goal" | "assist",
): OrganizationPlayerStats | undefined => {
  const top = [...stats].sort((a, b) => b[metric] - a[metric])[0];
  return top && top[metric] > 0 ? top : undefined;
};

/** Top scorer, top assister and the reader, with their figures of the year. */
export default function SeasonLeaders({
  orgId,
  stats,
  userId,
}: SeasonLeadersProps) {
  const { t } = useTranslation();
  const scorer = best(stats, "goal");
  const assister = best(stats, "assist");
  const mine = stats.find((row) => String(row.user_id) === String(userId));
  if (!scorer && !assister) return null;

  const rows = [
    scorer && {
      key: "scorer",
      player: scorer,
      label: t("organizations.agenda.top_scorer", "Artilharia"),
      value: t("organizations.agenda.your_goals", "{{count}} gols", {
        count: scorer.goal,
      }),
    },
    assister && {
      key: "assister",
      player: assister,
      label: t("organizations.agenda.top_assister", "Garçom"),
      value: t("organizations.agenda.your_assists", "{{count}} assistências", {
        count: assister.assist,
      }),
    },
    mine && {
      key: "you",
      player: mine,
      label: t("organizations.detail.mobile.you_label", "Você"),
      value: `${t("organizations.agenda.your_goals", "{{count}} gols", { count: mine.goal })}, ${t("organizations.agenda.your_assists", "{{count}} assistências", { count: mine.assist })}`,
    },
  ].filter((row) => row !== undefined);

  return (
    <Section
      flush
      title={t("organizations.agenda.season_title", "Destaques de {{year}}", {
        year: new Date().getFullYear(),
      })}
      action={
        <Button
          component={RouterLink}
          to={`/organizations/${orgId}/statistics`}
          sx={{ mr: -1.5, flexShrink: 0 }}
        >
          {t("organizations.agenda.season_action", "Ver ranking")}
        </Button>
      }
      data-testid="season-leaders"
    >
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {rows.map((row) => (
          <Box
            component="li"
            key={row.key}
            data-testid={`season-leader-${row.key}`}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              px: 2,
              py: 1.25,
              "& + &": { borderTop: "1px solid", borderColor: "divider" },
            }}
          >
            <SecureAvatar
              userId={row.player.user_id}
              filename={row.player.avatar_filename}
              fallbackText={getInitials(row.player.player_name)}
              sx={{ width: 40, height: 40 }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontWeight: 700 }}>
                {row.player.player_name}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {row.label}: {row.value}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Section>
  );
}
