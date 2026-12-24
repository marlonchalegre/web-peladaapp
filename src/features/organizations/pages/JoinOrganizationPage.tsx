import { useEffect, useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { Button } from "@mui/material";
import AuthShell from "../../auth/components/AuthShell";
import { Loading } from "../../../shared/components/Loading";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../app/providers/AuthContext";
import { api } from "../../../shared/api/client";
import {
  createApi,
  type OrganizationInvitation,
} from "../../../shared/api/endpoints";

const endpoints = createApi(api);

export default function JoinOrganizationPage() {
  const { token } = useParams<{ token: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [invitation, setInvitation] = useState<OrganizationInvitation | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (!token) return;

    // Auth check: ensure user is populated
    if (isAuthenticated && !user) return;

    const fetchInfo = async () => {
      try {
        const info = await endpoints.getInvitationInfo(token);
        setInvitation(info);

        if (isAuthenticated && user) {
          const orgs = await endpoints.listUserOrganizations(user.id);
          if (orgs.some((org) => org.id === info.organization_id)) {
            navigate(`/organizations/${info.organization_id}`);
          }
        }
      } catch {
        setError(t("organizations.invitation.error.invalid_token"));
      } finally {
        setLoading(false);
      }
    };

    fetchInfo();
  }, [token, t, isAuthenticated, user, navigate]);

  const handleJoin = async () => {
    if (!token) return;

    if (!isAuthenticated) {
      navigate(`/login?redirect=/join/${token}`);
      return;
    }

    setJoining(true);
    try {
      const result = await endpoints.acceptInvitation(token);
      navigate(`/organizations/${result.organization_id}`);
    } catch {
      setError(t("organizations.invitation.error.join_failed"));
    } finally {
      setJoining(false);
    }
  };

  if (loading) return <Loading />;

  const leave = isAuthenticated
    ? { to: "/home", label: t("common.back_to_home") }
    : { to: "/", label: t("organizations.invitation.see_app") };

  if (!invitation) {
    return (
      <AuthShell
        title={t("organizations.invitation.invalid_title")}
        description={t("organizations.invitation.invalid_help")}
        error={error || t("organizations.invitation.error.invalid_token")}
      >
        <Button
          component={RouterLink}
          to={leave.to}
          variant="contained"
          size="large"
        >
          {leave.label}
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={t("organizations.invitation.join_named", {
        name: invitation.organization_name,
      })}
      description={t("organizations.invitation.join_description", {
        name: invitation.organization_name,
      })}
      error={error}
    >
      <Button
        variant="contained"
        size="large"
        onClick={handleJoin}
        disabled={joining}
        data-testid="join-org-button"
      >
        {joining
          ? t("common.loading")
          : t("organizations.invitation.button.join")}
      </Button>
      <Button
        component={RouterLink}
        to={leave.to}
        variant="outlined"
        color="inherit"
        size="large"
        disabled={joining}
        data-testid="cancel-join-button"
      >
        {t("common.cancel")}
      </Button>
    </AuthShell>
  );
}
