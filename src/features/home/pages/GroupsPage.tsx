import { useEffect, useState } from "react";
import { Alert, Button, Container } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../../app/providers/AuthContext";
import { Loading } from "../../../shared/components/Loading";
import PageHeader from "../../../shared/components/layout/PageHeader";
import Section from "../../../shared/components/layout/Section";
import OrganizationsList from "../components/OrganizationsList";
import CreateOrganizationDialog from "../components/CreateOrganizationDialog";
import { useUserOrganizations } from "../hooks/useUserOrganizations";

export default function GroupsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const {
    adminOrgs,
    memberOrgs,
    loading,
    error,
    fetchOrganizations,
    createOrganization,
  } = useUserOrganizations();

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  if (loading) return <Loading />;

  return (
    <Container sx={{ pb: 4 }}>
      <PageHeader
        title={t("home.sections.my_organizations", "Meus grupos")}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setDialogOpen(true)}
            data-testid="create-org-open-dialog"
          >
            {t("home.actions.create_organization", "Criar grupo")}
          </Button>
        }
      />
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Section flush>
        <OrganizationsList adminOrgs={adminOrgs} memberOrgs={memberOrgs} />
      </Section>
      <CreateOrganizationDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={createOrganization}
        allowOrgCreation={user?.allow_org_creation === true}
      />
    </Container>
  );
}
