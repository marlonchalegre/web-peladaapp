import { useState } from "react";
import { Box, TextField, Button, Alert, Grid } from "@mui/material";
import { useTranslation } from "react-i18next";
import Section from "../../../shared/components/layout/Section";
import type { Organization } from "../../../shared/api/endpoints";
import { createApi } from "../../../shared/api/endpoints";
import { api } from "../../../shared/api/client";
import LocationAutocomplete from "../../../shared/components/LocationAutocomplete";

interface GeneralSettingsSectionProps {
  organization: Organization;
  onUpdateSuccess?: () => void;
}

const endpoints = createApi(api);

export default function GeneralSettingsSection({
  organization,
  onUpdateSuccess,
}: GeneralSettingsSectionProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [priorityLimitHours, setPriorityLimitHours] = useState<string>(
    organization.priority_confirmation_limit_hours != null
      ? String(organization.priority_confirmation_limit_hours)
      : "",
  );

  const [defaultMaxPlayers, setDefaultMaxPlayers] = useState<string>(
    organization.default_max_players != null
      ? String(organization.default_max_players)
      : "",
  );

  const [defaultLocation, setDefaultLocation] = useState<string>(
    organization.default_location != null ? organization.default_location : "",
  );

  const [youtubeChannelUrl, setYoutubeChannelUrl] = useState<string>(
    organization.youtube_channel_url != null
      ? organization.youtube_channel_url
      : "",
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    setError(null);

    const parsedValue =
      priorityLimitHours.trim() === ""
        ? null
        : Math.max(0, parseInt(priorityLimitHours, 10));

    const parsedMaxPlayers =
      defaultMaxPlayers.trim() === ""
        ? null
        : Math.max(1, parseInt(defaultMaxPlayers, 10));

    const parsedLocation =
      defaultLocation.trim() === "" ? null : defaultLocation.trim();

    const parsedYoutubeChannel =
      youtubeChannelUrl.trim() === "" ? null : youtubeChannelUrl.trim();

    const currentValue = organization.priority_confirmation_limit_hours ?? null;
    const currentMax = organization.default_max_players ?? null;
    const currentLocation = organization.default_location ?? null;
    const currentYoutubeChannel = organization.youtube_channel_url ?? null;

    if (
      parsedValue === currentValue &&
      parsedMaxPlayers === currentMax &&
      parsedLocation === currentLocation &&
      parsedYoutubeChannel === currentYoutubeChannel
    ) {
      setSuccess(true);
      return;
    }

    setLoading(true);
    try {
      await endpoints.updateOrganization(organization.id, {
        name: organization.name,
        priority_confirmation_limit_hours: parsedValue,
        default_max_players: parsedMaxPlayers,
        default_location: parsedLocation,
        youtube_channel_url: parsedYoutubeChannel,
      });

      setSuccess(true);
      if (onUpdateSuccess) onUpdateSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t(
              "organizations.management.settings.save_error",
              "Erro ao salvar configurações",
            ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      data-testid="general-settings-section"
    >
      <Section
        isPage
        title={t("organizations.management.settings.attendance_title")}
        description={t("organizations.management.settings.attendance_subtitle")}
      >
        {success && (
          <Alert
            severity="success"
            sx={{ mb: 3 }}
            data-testid="settings-save-success"
          >
            {t(
              "organizations.management.settings.save_success",
              "Configurações salvas com sucesso!",
            )}
          </Alert>
        )}

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 3 }}
            data-testid="settings-save-error"
          >
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              type="number"
              label={t(
                "organizations.management.settings.priority_limit_hours",
                "Prazo Limite de Confirmação Prioritária (horas)",
              )}
              value={priorityLimitHours}
              onChange={(e) => setPriorityLimitHours(e.target.value)}
              placeholder="ex: 24"
              slotProps={{
                htmlInput: {
                  min: 0,
                  "data-testid": "priority-confirmation-limit-input",
                },
              }}
              helperText={t(
                "organizations.management.settings.priority_limit_hours_help",
                "Horas antes da partida. Deixe em branco ou 0 para prioridade sem limite.",
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              type="number"
              label={t(
                "organizations.management.settings.default_max_players",
                "Máximo de Jogadores Padrão",
              )}
              value={defaultMaxPlayers}
              onChange={(e) => setDefaultMaxPlayers(e.target.value)}
              placeholder="ex: 14"
              slotProps={{
                htmlInput: {
                  min: 1,
                  "data-testid": "default-max-players-input",
                },
              }}
              helperText={t(
                "organizations.management.settings.default_max_players_help",
                "Valor padrão preenchido automaticamente ao criar novas peladas.",
              )}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <LocationAutocomplete
              value={defaultLocation}
              onChange={(val) => setDefaultLocation(val)}
              label={t(
                "organizations.management.settings.default_location",
                "Local Padrão",
              )}
              placeholder={t(
                "organizations.management.settings.default_location_placeholder",
                "Ex: Arena Vila Nova · Q2",
              )}
              helperText={t(
                "organizations.management.settings.default_location_help",
                "Endereço ou arena padrão preenchido automaticamente ao criar novas peladas. Suporta busca via OpenStreetMap.",
              )}
              dataTestId="default-location-autocomplete"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label={t(
                "organizations.management.settings.youtube_channel",
                "Canal do YouTube da Pelada",
              )}
              value={youtubeChannelUrl}
              onChange={(e) => setYoutubeChannelUrl(e.target.value)}
              placeholder="https://www.youtube.com/@suapelada"
              slotProps={{
                htmlInput: {
                  "data-testid": "youtube-channel-input",
                },
              }}
              helperText={t(
                "organizations.management.settings.youtube_channel_help",
                "URL do canal, @handle ou ID (UC...) usado para identificar vídeos das peladas automaticamente.",
              )}
            />
          </Grid>
        </Grid>

        <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            data-testid="save-general-settings-btn"
          >
            {loading
              ? t("common.actions.saving", "Salvando...")
              : t("common.actions.save", "Salvar")}
          </Button>
        </Box>
      </Section>
    </Box>
  );
}
