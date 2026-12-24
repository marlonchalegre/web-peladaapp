import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  FormControlLabel,
  FormGroup,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import Section from "../../../shared/components/layout/Section";
import type { Organization } from "../../../shared/api/endpoints";
import { createApi } from "../../../shared/api/endpoints";
import { api } from "../../../shared/api/client";

const NOTIFICATIONS = [
  "waha_start_msg_enabled",
  "waha_end_msg_enabled",
  "waha_attendance_reminder_enabled",
  "waha_vote_reminder_enabled",
  "waha_vote_ended_msg_enabled",
  "waha_use_all_mention",
] as const;

interface WahaConfigSectionProps {
  organization: Organization;
  onUpdateSuccess?: () => void;
}

const endpoints = createApi(api);

export default function WahaConfigSection({
  organization,
  onUpdateSuccess,
}: WahaConfigSectionProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [testSuccess, setTestSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    waha_api_url: organization.waha_api_url || "",
    waha_instance: organization.waha_instance || "",
    waha_group_id: organization.waha_group_id || "",
    waha_enabled: organization.waha_enabled || false,
    waha_start_msg_enabled: organization.waha_start_msg_enabled || false,
    waha_end_msg_enabled: organization.waha_end_msg_enabled || false,
    waha_attendance_reminder_enabled:
      organization.waha_attendance_reminder_enabled || false,
    waha_vote_reminder_enabled:
      organization.waha_vote_reminder_enabled || false,
    waha_vote_ended_msg_enabled:
      organization.waha_vote_ended_msg_enabled || false,
    waha_use_all_mention: organization.waha_use_all_mention ?? true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    setTestSuccess(false);

    try {
      await endpoints.updateOrganization(organization.id, formData);
      setSuccess(true);
      if (onUpdateSuccess) onUpdateSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("organizations.management.waha.error.save_failed"),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setTestLoading(true);
    setError(null);
    setTestSuccess(false);
    setSuccess(false);

    try {
      await endpoints.testWaha(organization.id);
      setTestSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("organizations.management.waha.error.test_failed"),
      );
    } finally {
      setTestLoading(false);
    }
  };

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit}
      spacing={4}
      sx={{ maxWidth: 760 }}
    >
      <Section
        isPage
        title={t("organizations.management.waha.title")}
        description={t("organizations.management.waha.subtitle")}
      >
        <FormControlLabel
          control={
            <Switch
              checked={formData.waha_enabled}
              onChange={handleChange}
              name="waha_enabled"
            />
          }
          label={t("organizations.management.waha.enabled")}
        />
        {formData.waha_enabled && (
          <FormGroup sx={{ mt: 2, gap: 0.5 }}>
            <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
              {t("organizations.management.waha.when_title")}
            </Typography>
            {NOTIFICATIONS.map((name) => (
              <FormControlLabel
                key={name}
                control={
                  <Switch
                    checked={formData[name]}
                    onChange={handleChange}
                    name={name}
                  />
                }
                label={t(
                  `organizations.management.waha.${name.replace("waha_", "")}`,
                )}
              />
            ))}
          </FormGroup>
        )}
      </Section>

      <Section
        title={t("organizations.management.waha.connection_title")}
        description={t("organizations.management.waha.connection_desc")}
      >
        <Stack spacing={2.5}>
          <TextField
            fullWidth
            label={t("organizations.management.waha.api_url")}
            name="waha_api_url"
            value={formData.waha_api_url}
            onChange={handleChange}
            placeholder="http://localhost:3000"
            helperText={t("organizations.management.waha.api_url_help")}
          />
          <TextField
            fullWidth
            label={t("organizations.management.waha.instance")}
            name="waha_instance"
            value={formData.waha_instance}
            onChange={handleChange}
            placeholder="default"
            helperText={t("organizations.management.waha.instance_help")}
          />
          <TextField
            fullWidth
            label={t("organizations.management.waha.group_id")}
            name="waha_group_id"
            value={formData.waha_group_id}
            onChange={handleChange}
            placeholder="1234567890@g.us"
            helperText={t("organizations.management.waha.group_id_help")}
          />
        </Stack>
      </Section>

      {success && (
        <Alert severity="success">
          {t("organizations.management.waha.save_success")}
        </Alert>
      )}
      {testSuccess && (
        <Alert severity="success">
          {t("organizations.management.waha.test_success")}
        </Alert>
      )}
      {error && <Alert severity="error">{error}</Alert>}

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          gap: 1.5,
        }}
      >
        <Button
          type="submit"
          variant="contained"
          disabled={loading}
          data-testid="waha-save-button"
        >
          {loading ? t("common.actions.saving") : t("common.actions.save")}
        </Button>
        <Button
          variant="outlined"
          onClick={handleTestConnection}
          disabled={testLoading || !formData.waha_enabled}
          data-testid="waha-test-connection-button"
        >
          {testLoading
            ? t("common.sending")
            : t("organizations.management.waha.test_connection")}
        </Button>
      </Box>
    </Stack>
  );
}
