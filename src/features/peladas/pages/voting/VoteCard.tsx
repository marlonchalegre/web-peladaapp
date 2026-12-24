import { Box, Button, Rating, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { SecureAvatar } from "../../../../shared/components/SecureAvatar";
import { getPlayerInitials } from "../../utils/playerUtils";

export interface PlayerVote {
  playerId: string;
  userId?: string;
  avatarFilename?: string | null;
  playerName: string;
  position?: string;
  stars: number | null;
  goals: number;
  assists: number;
  own_goals: number;
  voting_enabled: boolean;
}

interface VoteCardProps {
  vote: PlayerVote;
  canVote: boolean;
  isAdmin: boolean;
  isBusy: boolean;
  onRate: (playerId: string, stars: number | null) => void;
  onToggle: (vote: PlayerVote) => void;
}

/** One teammate to rate: who they are, what they did and five stars. */
export default function VoteCard({
  vote,
  canVote,
  isAdmin,
  isBusy,
  onRate,
  onToggle,
}: VoteCardProps) {
  const { t } = useTranslation();
  const position = t(
    `common.positions.${vote.position?.toLowerCase() ?? "unknown"}`,
  );
  const facts = [
    position,
    vote.goals > 0 &&
      t("user.profile.format.goals", { count: vote.goals }).toLowerCase(),
    vote.assists > 0 &&
      t("user.profile.format.assists", { count: vote.assists }).toLowerCase(),
    vote.own_goals > 0 &&
      t("peladas.voting.own_goals", { count: vote.own_goals }),
  ].filter(Boolean);

  return (
    <Box
      component="li"
      data-testid={`voting-card-${vote.playerId}`}
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "44px minmax(0, 1fr)",
          sm: "44px minmax(0, 1fr) auto",
        },
        columnGap: 1.5,
        rowGap: 1,
        alignItems: "center",
        px: 2,
        py: 1.75,
        borderTop: "1px solid",
        borderColor: "divider",
        "&:first-of-type": { borderTop: 0 },
      }}
    >
      <SecureAvatar
        userId={vote.userId}
        filename={vote.avatarFilename}
        fallbackText={getPlayerInitials(vote.playerName)}
        sx={{ width: 44, height: 44, opacity: vote.voting_enabled ? 1 : 0.5 }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography component="h2" sx={{ fontWeight: 700 }}>
          {vote.playerName}
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {facts.join(", ")}
        </Typography>
      </Box>
      <Box
        sx={{
          gridColumn: { xs: "1 / -1", sm: "auto" },
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          columnGap: 1,
        }}
      >
        {vote.voting_enabled ? (
          <Rating
            name={`player-${vote.playerId}`}
            value={vote.stars}
            onChange={(_, stars) => onRate(vote.playerId, stars)}
            max={5}
            disabled={!canVote}
            data-testid={`rating-${vote.playerId}`}
            aria-label={t("peladas.voting.rate_player", {
              name: vote.playerName,
            })}
            sx={{
              ml: { xs: -0.75, sm: 0 },
              fontSize: "2.25rem",
              "& label": { px: 0.5 },
            }}
          />
        ) : (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("peladas.voting.not_rated")}
          </Typography>
        )}
        {isAdmin && (
          <Button
            size="small"
            variant="text"
            disabled={isBusy}
            color={vote.voting_enabled ? "inherit" : "primary"}
            onClick={() => onToggle(vote)}
            sx={{
              flexShrink: 0,
              ml: "auto",
              color: vote.voting_enabled ? "text.secondary" : undefined,
            }}
          >
            {vote.voting_enabled
              ? t("common.actions.disable")
              : t("common.actions.enable")}
          </Button>
        )}
      </Box>
    </Box>
  );
}
