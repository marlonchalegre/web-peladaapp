import { Button, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import Section from "../../../shared/components/layout/Section";

interface DangerZoneSectionProps {
  orgName: string;
  onDeleteClick: () => void;
  actionLoading: boolean;
}

export default function DangerZoneSection({
  orgName,
  onDeleteClick,
  actionLoading,
}: DangerZoneSectionProps) {
  const { t } = useTranslation();

  return (
    <Section title={t("organizations.management.sections.danger_zone")}>
      <Typography sx={{ mb: 2 }}>
        {t("organizations.management.delete_description")}
      </Typography>
      <Button
        variant="outlined"
        color="error"
        onClick={onDeleteClick}
        disabled={actionLoading}
        data-testid="delete-org-button"
      >
        {t("organizations.table.aria.delete", { name: orgName })}
      </Button>
    </Section>
  );
}
