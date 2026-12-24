import { Box, Button, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { OrganizationInvitation } from "../../../shared/api/endpoints";
import Section from "../../../shared/components/layout/Section";

type Props = {
  invitations: OrganizationInvitation[];
  onAccept: (token: string) => Promise<void>;
};

export default function PendingInvitations({ invitations, onAccept }: Props) {
  const { t } = useTranslation();

  if (invitations.length === 0) return null;

  return (
    <Section
      title={t("home.sections.pending_invitations.title", "Convites")}
      flush
    >
      {invitations.map((inv) => (
        <Box
          key={inv.id}
          data-testid={`invitation-card-${inv.organization_name}`}
          sx={{
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
            "& + &": { borderTop: "1px solid", borderColor: "divider" },
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ fontWeight: 700 }}>
              {inv.organization_name}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t(
                "home.sections.pending_invitations.invited_to_join",
                "Convidou você para o grupo",
              )}
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={() => onAccept(inv.token)}
            data-testid={`accept-invitation-${inv.organization_name}`}
            data-analytics-id="accept-invite-btn"
            sx={{ flexShrink: 0 }}
          >
            {t("common.accept", "Aceitar")}
          </Button>
        </Box>
      ))}
    </Section>
  );
}
