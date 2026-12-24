import { Box, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useTranslation } from "react-i18next";
import { SecureAvatar } from "../../../../shared/components/SecureAvatar";
import type { VoterStatusItem } from "../../../../shared/api/endpoints";
import { getPlayerInitials } from "../../utils/playerUtils";

type Voter = Pick<VoterStatusItem, "player_id" | "name" | "has_voted"> &
  Partial<VoterStatusItem>;

interface VoterStatusGroupsProps {
  voters: Voter[];
}

/** Who already voted and who is missing. Only admins ever see this list. */
export default function VoterStatusGroups({ voters }: VoterStatusGroupsProps) {
  const { t } = useTranslation();
  const groups = [
    {
      key: "pending",
      title: t("peladas.voting.status.pending"),
      items: voters.filter((voter) => !voter.has_voted),
    },
    {
      key: "voted",
      title: t("peladas.voting.status.voted"),
      items: voters.filter((voter) => voter.has_voted),
    },
  ];

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      {groups.map(({ key, title, items }) => (
        <Box key={key}>
          <Typography component="h3" sx={{ fontWeight: 700, mb: 1 }}>
            {`${title} (${items.length})`}
          </Typography>
          {items.length === 0 ? (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t(
                key === "voted"
                  ? "peladas.voting.status.none"
                  : "peladas.voting.status.everyone",
              )}
            </Typography>
          ) : (
            <Box
              component="ul"
              sx={{
                listStyle: "none",
                m: 0,
                p: 0,
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
                columnGap: 2,
                rowGap: 1.25,
              }}
            >
              {items.map((voter) => (
                <Box
                  component="li"
                  key={voter.player_id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    minWidth: 0,
                  }}
                >
                  <SecureAvatar
                    userId={voter.user_id}
                    filename={voter.avatar_filename}
                    fallbackText={getPlayerInitials(voter.name)}
                    sx={{ width: 28, height: 28, fontSize: "0.75rem" }}
                  />
                  <Typography variant="body2" noWrap sx={{ minWidth: 0 }}>
                    {voter.name}
                  </Typography>
                  {voter.has_voted && (
                    <CheckCircleIcon
                      sx={{ fontSize: 16, color: "success.main" }}
                    />
                  )}
                </Box>
              ))}
            </Box>
          )}
        </Box>
      ))}
    </Box>
  );
}
