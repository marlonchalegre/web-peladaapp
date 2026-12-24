import { useMemo, useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import IosShareRoundedIcon from "@mui/icons-material/IosShareRounded";
import { useTranslation } from "react-i18next";
import { Link as RouterLink } from "react-router-dom";
import type { User, UserProfileDashboard } from "../../../shared/api/endpoints";
import EmptyState from "../../../shared/components/layout/EmptyState";
import PitchPanel from "../../../shared/components/layout/PitchPanel";
import Section from "../../../shared/components/layout/Section";
import ReviewInvite from "../../review/components/ReviewInvite";
import PlayerCard from "./PlayerCard";
import ShareCardDialog from "./ShareCardDialog";
import StatStrip from "../../../shared/components/layout/StatStrip";
import {
  buildProfileSkillRows,
  calculateSkillAverage,
  formatRating,
  formatSkill,
  summarizePresence,
  toRecentMatchRows,
} from "../utils/profileFormat";

/** Rows shown before the list is expanded. */
const COLLAPSED_ROWS = 5;

const PRESENCE_STYLE = {
  present: { bgcolor: "primary.main", borderColor: "primary.main" },
  absent: { bgcolor: "secondary.main", borderColor: "secondary.main" },
  no_game: { bgcolor: "transparent", borderColor: "divider" },
} as const;

export interface UserProfileViewProps {
  user: User | null;
  name: string;
  username: string;
  position: string;
  initials: string;
  avatarFilename: string | null;
  dashboard: UserProfileDashboard | null;
}

export default function UserProfileView({
  user,
  name,
  username,
  position,
  initials,
  avatarFilename,
  dashboard,
}: UserProfileViewProps) {
  const { t } = useTranslation();
  const [showAll, setShowAll] = useState(false);
  const [sharing, setSharing] = useState(false);

  const skills = useMemo(
    () => buildProfileSkillRows(dashboard?.skills, t),
    [dashboard?.skills, t],
  );
  const matches = useMemo(
    () =>
      toRecentMatchRows(
        (dashboard?.recent_peladas ?? []).filter((pelada) => pelada.user),
        t,
      ),
    [dashboard?.recent_peladas, t],
  );
  const average = calculateSkillAverage(skills);
  const presence = dashboard?.presence ?? [];
  const { streak } = summarizePresence(presence);
  const summary = dashboard?.summary;
  const visibleMatches = showAll ? matches : matches.slice(0, COLLAPSED_ROWS);

  const positionName = position
    ? t(`common.positions.${position.toLowerCase()}`)
    : null;
  const { rating, stats } = useMemo(
    () => ({
      rating: {
        key: "rating",
        label: t("user.profile.avg_rating"),
        value: formatRating(summary?.avg_rating),
      },
      stats: [
        {
          key: "matches",
          label: t("home.stats.matches_short"),
          value: summary?.matches_played ?? 0,
        },
        {
          key: "goals",
          label: t("home.stats.goals_short"),
          value: summary?.goals ?? 0,
        },
        {
          key: "assists",
          label: t("home.stats.assists_short"),
          value: summary?.assists ?? 0,
        },
      ],
    }),
    [summary, t],
  );
  const card = useMemo(
    () => ({
      name,
      initials,
      subtitle: [`@${username}`, positionName].filter(Boolean).join(" · "),
      rating,
      stats,
    }),
    [name, initials, username, positionName, rating, stats],
  );

  const awards = [
    {
      key: "titles",
      count: summary?.titles ?? 0,
      label: t("user.profile.awards.titles"),
    },
    {
      key: "mvp",
      count: summary?.mvp_count ?? 0,
      label: t("user.profile.awards.mvp"),
    },
    {
      key: "garcom",
      count: summary?.garcom_count ?? 0,
      label: t("user.profile.awards.garcom"),
    },
  ].filter((award) => award.count > 0);

  return (
    <Stack spacing={{ xs: 3, md: 4 }}>
      <PitchPanel data-testid="profile-hero">
        <PlayerCard
          userId={user?.id ?? "0"}
          avatarFilename={avatarFilename}
          initials={initials}
          name={name}
          username={username}
          position={positionName}
          rating={rating}
          stats={stats}
        />
        <Box sx={{ mt: 2.5, textAlign: "center" }}>
          <Button
            startIcon={<IosShareRoundedIcon />}
            onClick={() => setSharing(true)}
            data-testid="share-card-open"
            sx={{
              color: "hero.text",
              bgcolor: "hero.control",
              "&:hover": { bgcolor: "hero.controlHover" },
            }}
          >
            {t("share.card.title")}
          </Button>
        </Box>
        {awards.length > 0 && (
          <Typography sx={{ mt: 3, fontWeight: 700, textAlign: "center" }}>
            {awards
              .map((award) => `${award.count}× ${award.label}`)
              .join("  ·  ")}
          </Typography>
        )}
      </PitchPanel>
      <ReviewInvite />
      <ShareCardDialog
        open={sharing}
        onClose={() => setSharing(false)}
        userId={user?.id ?? "0"}
        avatarFilename={avatarFilename}
        card={card}
      />

      <Box
        sx={{
          display: "grid",
          gap: { xs: 3, md: 4 },
          gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "7fr 5fr" },
          alignItems: "start",
        }}
      >
        <Section
          title={t("user.profile.recent_peladas")}
          flush
          data-testid="profile-recent"
        >
          {matches.length === 0 ? (
            <EmptyState
              title={t("user.profile.recent_empty")}
              description={t("user.profile.recent_empty_desc")}
            />
          ) : (
            <>
              <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
                {visibleMatches.map((match, index) => (
                  <Box
                    component="li"
                    key={match.id}
                    sx={{
                      borderTop: index ? "1px solid" : "none",
                      borderColor: "divider",
                    }}
                  >
                    <Box
                      component={RouterLink}
                      to={`/peladas/${match.id}/results`}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        px: 2,
                        py: 1.5,
                        minHeight: 64,
                        color: "text.primary",
                        textDecoration: "none",
                        "&:hover": { bgcolor: "action.hover" },
                      }}
                    >
                      <Typography
                        sx={{
                          width: 48,
                          flexShrink: 0,
                          fontWeight: 800,
                          fontStretch: "75%",
                          fontSize: "1.125rem",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {match.date}
                      </Typography>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 600 }}>
                          {match.desc}
                        </Typography>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{ color: "text.secondary" }}
                        >
                          {[match.group, match.sub].filter(Boolean).join(" · ")}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: "right", flexShrink: 0 }}>
                        <Typography
                          sx={{
                            fontWeight: 800,
                            fontStretch: "75%",
                            fontSize: "1.25rem",
                            lineHeight: 1.1,
                          }}
                        >
                          {match.score}
                        </Typography>
                        {match.badge && (
                          <Typography
                            sx={{
                              fontSize: "0.8125rem",
                              fontWeight: 600,
                              color: "gold.subtleText",
                            }}
                          >
                            {match.badge}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
              {matches.length > COLLAPSED_ROWS && (
                <Box
                  sx={{ p: 1, borderTop: "1px solid", borderColor: "divider" }}
                >
                  <Button
                    fullWidth
                    aria-expanded={showAll}
                    onClick={() => setShowAll((open) => !open)}
                  >
                    {showAll
                      ? t("user.profile.show_less")
                      : t("user.profile.show_all", { count: matches.length })}
                  </Button>
                </Box>
              )}
            </>
          )}
        </Section>

        <Stack spacing={{ xs: 3, md: 4 }}>
          <Section
            title={t("user.profile.skills_title")}
            description={
              average === null
                ? undefined
                : t("user.profile.skills_summary", {
                    average: formatSkill(average),
                    count: dashboard?.skills.ratings_count ?? 0,
                  })
            }
          >
            {average === null ? (
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {t("user.profile.skills_empty")}
              </Typography>
            ) : (
              <Box component="dl" sx={{ m: 0, display: "grid", gap: 1.5 }}>
                {skills.map((skill) => (
                  <Box
                    key={skill.label}
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "96px 1fr 32px",
                      alignItems: "center",
                      gap: 1.5,
                    }}
                  >
                    <Typography component="dt" sx={{ fontSize: "0.9375rem" }}>
                      {skill.label}
                    </Typography>
                    <Box
                      aria-hidden="true"
                      sx={{
                        gridColumn: 2,
                        height: 8,
                        borderRadius: "4px",
                        bgcolor: "action.hover",
                        overflow: "hidden",
                      }}
                    >
                      <Box
                        sx={{
                          width: `${((skill.value ?? 0) / 5) * 100}%`,
                          height: "100%",
                          borderRadius: "4px",
                          bgcolor: "primary.main",
                        }}
                      />
                    </Box>
                    <Typography
                      component="dd"
                      sx={{
                        m: 0,
                        textAlign: "right",
                        fontWeight: 800,
                        fontStretch: "75%",
                      }}
                    >
                      {formatSkill(skill.value)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Section>

          {presence.length > 0 && (
            <Section
              title={t("user.profile.attendance_label")}
              description={t("user.profile.attendance_12_weeks")}
              action={
                <Typography
                  sx={{
                    fontWeight: 800,
                    fontStretch: "75%",
                    fontSize: "1.75rem",
                  }}
                >
                  {summary?.attendance_rate == null
                    ? "—"
                    : `${Math.round(summary.attendance_rate)}%`}
                </Typography>
              }
            >
              <Box
                component="ul"
                aria-label={t("user.profile.attendance_12_weeks")}
                sx={{
                  listStyle: "none",
                  m: 0,
                  p: 0,
                  display: "grid",
                  gridTemplateColumns: `repeat(${presence.length}, 1fr)`,
                  gap: 0.5,
                }}
              >
                {presence.map((week) => (
                  <Box
                    component="li"
                    key={week.week_start}
                    aria-label={`${week.week_start.slice(8, 10)}/${week.week_start.slice(5, 7)}: ${t(`user.profile.${week.status}`)}`}
                    sx={{
                      height: 28,
                      borderRadius: "4px",
                      border: "1px solid",
                      ...PRESENCE_STYLE[week.status],
                    }}
                  />
                ))}
              </Box>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  columnGap: 2,
                  rowGap: 0.5,
                  mt: 1.5,
                }}
              >
                {(["present", "absent", "no_game"] as const).map((status) => (
                  <Box
                    key={status}
                    sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
                  >
                    <Box
                      aria-hidden="true"
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: "3px",
                        border: "1px solid",
                        ...PRESENCE_STYLE[status],
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      {t(`user.profile.${status}`)}
                    </Typography>
                  </Box>
                ))}
              </Box>
              {streak > 1 && (
                <Typography sx={{ mt: 1.5, fontWeight: 600 }}>
                  {t("user.profile.streak", { count: streak })}
                </Typography>
              )}
            </Section>
          )}
        </Stack>
      </Box>

      {(dashboard?.groups.length ?? 0) > 0 && (
        <Box component="section">
          <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>
            {t("user.profile.per_group")}
          </Typography>
          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: {
                xs: "minmax(0, 1fr)",
                md: "repeat(2, minmax(0, 1fr))",
              },
            }}
          >
            {dashboard?.groups.map((group) => (
              <Section key={group.organization_id} flush>
                <Typography sx={{ fontWeight: 700, px: 1.5, pt: 1.5 }}>
                  {group.organization_name}
                </Typography>
                <StatStrip
                  items={[
                    {
                      key: "matches",
                      label: t("home.stats.matches_short"),
                      value: group.peladas_played,
                    },
                    {
                      key: "goals",
                      label: t("home.stats.goals_short"),
                      value: group.goals,
                    },
                    {
                      key: "assists",
                      label: t("home.stats.assists_short"),
                      value: group.assists,
                    },
                    {
                      key: "titles",
                      label: t("user.profile.titles_label"),
                      value: group.titles,
                    },
                  ]}
                />
              </Section>
            ))}
          </Box>
        </Box>
      )}
    </Stack>
  );
}
