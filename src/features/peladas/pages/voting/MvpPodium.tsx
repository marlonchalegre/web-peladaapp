import { useMemo } from "react";
import { Box, Typography, Grid, Paper } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { useTranslation } from "react-i18next";
import { SecureAvatar } from "../../../../shared/components/SecureAvatar";
import type { PlayerResult } from "../../../../shared/api/types";
import { getInitials } from "../../../../shared/utils/initials";

interface MvpPodiumProps {
  mvp: PlayerResult[];
}

interface PodiumSlotConfig {
  rankIndex: number;
  avatarSize: number;
  avatarBgColor: string;
  avatarBorder?: string;
  showTrophy?: boolean;
  nameVariant: "h6" | "subtitle2";
  starsVariant: "subtitle1" | "caption";
  starsColor?: "primary";
  starsFontWeight?: "bold";
  pedestalBgColor: string;
  pedestalHeight: number;
  pedestalOpacity?: number;
}

const PODIUM_SLOTS: PodiumSlotConfig[] = [
  {
    rankIndex: 1,
    avatarSize: 56,
    avatarBgColor: "grey.400",
    nameVariant: "subtitle2",
    starsVariant: "caption",
    pedestalBgColor: "grey.100",
    pedestalHeight: 60,
  },
  {
    rankIndex: 0,
    avatarSize: 80,
    avatarBgColor: "gold",
    avatarBorder: "4px solid gold",
    showTrophy: true,
    nameVariant: "h6",
    starsVariant: "subtitle1",
    starsColor: "primary",
    starsFontWeight: "bold",
    pedestalBgColor: "gold",
    pedestalHeight: 100,
    pedestalOpacity: 0.8,
  },
  {
    rankIndex: 2,
    avatarSize: 56,
    avatarBgColor: "brown",
    nameVariant: "subtitle2",
    starsVariant: "caption",
    pedestalBgColor: "grey.100",
    pedestalHeight: 40,
  },
];

export default function MvpPodium({ mvp }: MvpPodiumProps) {
  const { t } = useTranslation();
  const podiumPlayers = useMemo(() => {
    const top: (PlayerResult & { average_stars: number })[] = [];
    for (const p of mvp) {
      if (p.average_stars != null) {
        top.push({ ...p, average_stars: p.average_stars });
        if (top.length === 3) break;
      }
    }
    return top;
  }, [mvp]);

  return (
    <Paper
      variant="outlined"
      sx={{ p: 3, borderRadius: "16px", height: "100%" }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
        <EmojiEventsIcon color="primary" fontSize="large" />
        <Typography
          variant="h5"
          sx={{
            fontWeight: "bold",
          }}
        >
          {t("peladas.voting.results.mvp_title")}
        </Typography>
      </Box>

      {podiumPlayers.length === 0 ? (
        <Typography
          variant="body2"
          sx={{ color: "text.secondary", textAlign: "center", py: 4 }}
        >
          {t("peladas.voting.results.awaiting_min_evaluations")}
        </Typography>
      ) : (
        <Grid
          container
          spacing={2}
          sx={{
            alignItems: "flex-end",
          }}
        >
          {PODIUM_SLOTS.map((slot) => {
            const player = podiumPlayers[slot.rankIndex];
            return (
              <Grid size={{ xs: 4 }} key={slot.rankIndex}>
                {player && (
                  <Box sx={{ textAlign: "center" }}>
                    {slot.showTrophy && (
                      <EmojiEventsIcon
                        sx={{ color: "gold", fontSize: 40, mb: 1 }}
                      />
                    )}
                    <SecureAvatar
                      userId={player.user_id || "0"}
                      filename={player.avatar_filename}
                      sx={{
                        bgcolor: slot.avatarBgColor,
                        width: slot.avatarSize,
                        height: slot.avatarSize,
                        mx: "auto",
                        mb: 1,
                        border: slot.avatarBorder,
                      }}
                      fallbackText={getInitials(player.name)}
                    />
                    <Typography
                      variant={slot.nameVariant}
                      noWrap
                      sx={{
                        fontWeight: "bold",
                      }}
                    >
                      {player.name}
                    </Typography>
                    <Typography
                      variant={slot.starsVariant}
                      color={slot.starsColor}
                      sx={{
                        color: slot.starsColor ? undefined : "text.secondary",
                        fontWeight: slot.starsFontWeight,
                      }}
                    >
                      {player.average_stars.toFixed(1)} ★
                    </Typography>
                    <Box
                      sx={{
                        bgcolor: slot.pedestalBgColor,
                        height: slot.pedestalHeight,
                        mt: 1,
                        borderRadius: "8px 8px 0 0",
                        opacity: slot.pedestalOpacity,
                      }}
                    />
                  </Box>
                )}
              </Grid>
            );
          })}
        </Grid>
      )}
    </Paper>
  );
}
