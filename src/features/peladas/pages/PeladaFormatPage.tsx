import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Container,
  Typography,
  Box,
  Button,
  Alert,
  Stack,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/Loading";
import BreadcrumbNav from "../../../shared/components/BreadcrumbNav";
import PeladaWizardStepper from "../components/PeladaWizardStepper";
import PeladaFormatSelector from "../components/PeladaFormatSelector";
import { redirectByPeladaStatus } from "../utils/peladaNavigation";
import { api } from "../../../shared/api/client";
import {
  createApi,
  type PeladaFormat,
  type PeladaFormatConfig,
} from "../../../shared/api/endpoints";
import { DEFAULT_PELADA_FORMAT_CONFIG } from "../../../shared/api/types";

const endpoints = createApi(api);

export default function PeladaFormatPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const peladaId = id!;
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [format, setFormat] = useState<PeladaFormat>("round_robin");
  const [formatConfig, setFormatConfig] = useState<PeladaFormatConfig>(
    DEFAULT_PELADA_FORMAT_CONFIG,
  );
  const initialPersistedRef = useRef<{
    format: PeladaFormat | null;
    formatConfig: PeladaFormatConfig | null;
  }>({ format: null, formatConfig: null });

  const fetchPelada = useCallback(async () => {
    try {
      setLoading(true);
      const data = await endpoints.getPeladaFullDetails(peladaId);
      const status = data.pelada.status || "";

      if (
        redirectByPeladaStatus(peladaId, status, navigate, location.pathname)
      ) {
        return;
      }
      if (!data.pelada.is_admin) {
        navigate(`/peladas/${peladaId}`);
        return;
      }

      setOrganizationId(data.pelada.organization_id);

      const savedConfig = data.pelada.format_config || {};
      const hasSavedConfig = Object.keys(savedConfig).length > 0;
      const orgDefaultConfig = data.pelada.org_default_format_config || {};

      const initialFormat = (
        hasSavedConfig || data.pelada.has_schedule_plan
          ? data.pelada.format ||
            data.pelada.org_default_format ||
            "round_robin"
          : data.pelada.org_default_format ||
            data.pelada.format ||
            "round_robin"
      ) as PeladaFormat;
      const resolvedConfig = {
        ...DEFAULT_PELADA_FORMAT_CONFIG,
        ...(hasSavedConfig ? savedConfig : orgDefaultConfig),
      };

      initialPersistedRef.current = {
        format: hasSavedConfig
          ? (data.pelada.format as PeladaFormat) || "round_robin"
          : null,
        formatConfig: hasSavedConfig ? resolvedConfig : null,
      };
      setFormat(initialFormat);
      setFormatConfig(resolvedConfig);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t("peladas.detail.error.load_failed");
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [peladaId, navigate, location.pathname, t]);

  useEffect(() => {
    fetchPelada();
  }, [fetchPelada]);

  const handleNext = async () => {
    if (saving) return;
    const initial = initialPersistedRef.current;
    const isUnchanged =
      initial.format === format &&
      initial.formatConfig !== null &&
      JSON.stringify(initial.formatConfig) === JSON.stringify(formatConfig);

    if (isUnchanged) {
      navigate(`/peladas/${peladaId}`);
      return;
    }

    try {
      setSaving(true);
      setError(null);
      await endpoints.updatePelada(peladaId, {
        format,
        format_config: formatConfig,
      });
      navigate(`/peladas/${peladaId}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t("peladas.detail.error.update_failed", "Erro ao salvar formato");
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box sx={{ mb: 3 }}>
          <BreadcrumbNav
            items={[
              {
                label: t("common.organization"),
                path: `/organizations/${organizationId}`,
              },
              {
                label: t("peladas.detail.title"),
                path: `/peladas/${peladaId}`,
              },
              { label: t("peladas.wizard.step_format_title", "Formato") },
            ]}
          />
          <Typography
            variant="h4"
            sx={{ mt: 1, fontWeight: "bold" }}
            data-testid="pelada-format-page-title"
          >
            {t("peladas.formats.page_title", "Configurar Formato da Pelada")}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t(
              "peladas.formats.page_subtitle",
              "Escolha o modelo e as regras da pelada antes de montar os times.",
            )}
          </Typography>
        </Box>

        <PeladaWizardStepper peladaId={peladaId} activeStep={0} />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <PeladaFormatSelector
          teamCount={0}
          format={format}
          formatConfig={formatConfig}
          matchesPerTeam={formatConfig.matches_per_team || 2}
          onFormatChange={setFormat}
          onFormatConfigChange={setFormatConfig}
          onMatchesPerTeamChange={(val) =>
            setFormatConfig((prev) => ({ ...prev, matches_per_team: val }))
          }
          showMatchesPerTeamSelect={false}
        />

        <Stack direction="row" sx={{ mt: 3, justifyContent: "flex-end" }}>
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForwardIcon />}
            onClick={handleNext}
            disabled={saving}
            data-testid="wizard-next-to-teams"
            sx={{ borderRadius: 3, px: 4, fontWeight: "bold" }}
          >
            {t("peladas.wizard.next_teams", "Próximo: Montar Times")}
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}
