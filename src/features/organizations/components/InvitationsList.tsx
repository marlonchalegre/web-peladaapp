import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { useTranslation } from "react-i18next";
import type { OrganizationInvitation } from "../../../shared/api/endpoints";
import EmptyState from "../../../shared/components/layout/EmptyState";
import Section from "../../../shared/components/layout/Section";

interface InvitationsListProps {
  invitations: OrganizationInvitation[];
  publicInviteLink: string | null;
  onRevoke: (invitationId: string) => void;
  onResetLink: () => void;
  onInviteClick: () => void;
  actionLoading: boolean;
}

export default function InvitationsList({
  invitations,
  publicInviteLink,
  onRevoke,
  onResetLink,
  onInviteClick,
  actionLoading,
}: InvitationsListProps) {
  const { t } = useTranslation();

  const [linkCopied, setLinkCopied] = useState(false);
  const sent = invitations.filter((invitation) => invitation.email);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <Stack spacing={4} sx={{ maxWidth: 760 }}>
      <Section
        isPage
        title={t("organizations.management.sections.invitations")}
        action={
          <Button
            variant="outlined"
            onClick={onInviteClick}
            disabled={actionLoading}
            startIcon={<PersonAddIcon />}
            data-testid="invitations-invite-button"
          >
            {t("organizations.dialog.invite_player.title")}
          </Button>
        }
      >
        <Typography sx={{ fontWeight: 700 }}>
          {t("organizations.dialog.invite_player.public_link")}
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {t("organizations.invitation.link_desc")}
        </Typography>
        {publicInviteLink && (
          <Typography
            data-testid="public-invite-link-text"
            sx={{
              mt: 1.5,
              p: 1.5,
              borderRadius: "14px",
              bgcolor: "action.hover",
              overflowWrap: "anywhere",
              fontSize: "0.9375rem",
            }}
          >
            {publicInviteLink}
          </Typography>
        )}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1,
            mt: 1.5,
          }}
        >
          {publicInviteLink && (
            <Button
              variant="contained"
              startIcon={linkCopied ? <CheckIcon /> : <ContentCopyIcon />}
              onClick={() => {
                copyToClipboard(publicInviteLink);
                setLinkCopied(true);
              }}
            >
              {linkCopied ? t("common.copied") : t("common.copy_link")}
            </Button>
          )}
          <Button
            onClick={onResetLink}
            disabled={actionLoading}
            data-testid="reset-public-link-button"
          >
            {t("organizations.invitation.new_link")}
          </Button>
        </Box>
      </Section>

      <Section flush title={t("organizations.invitation.pending_title")}>
        {sent.length === 0 ? (
          <EmptyState title={t("organizations.invitation.empty")} />
        ) : (
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
            {sent.map((inv) => (
              <Box
                component="li"
                key={inv.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  pl: 2,
                  pr: 1,
                  py: 1.25,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  "&:last-of-type": { borderBottom: 0 },
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 600 }}>
                    {inv.email}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mt: 0.25,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      {new Date(inv.created_at).toLocaleDateString(
                        t("common.locale_code", "pt-BR"),
                      )}
                    </Typography>
                    <Chip
                      label={t(
                        `organizations.invitation.status.${inv.status}`,
                        inv.status,
                      )}
                      size="small"
                      color={inv.status === "pending" ? "warning" : "default"}
                    />
                  </Box>
                </Box>
                <Tooltip title={t("common.copy_link")}>
                  <IconButton
                    onClick={() =>
                      copyToClipboard(
                        `${window.location.origin}/join/${inv.token}`,
                      )
                    }
                    aria-label={t("common.copy_link")}
                    data-testid={`copy-link-${inv.token}`}
                  >
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title={t("common.revoke")}>
                  <IconButton
                    onClick={() => onRevoke(inv.id)}
                    disabled={actionLoading}
                    aria-label={t("common.revoke")}
                    data-testid={`revoke-invitation-${inv.id}`}
                    sx={{ "&:hover": { color: "error.main" } }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            ))}
          </Box>
        )}
      </Section>
    </Stack>
  );
}
