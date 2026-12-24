import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/Loading";
import PeladaWizardLayout from "../components/PeladaWizardLayout";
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

  // A superseded answer must not undo a format already being picked.
  const fetchPelada = useCallback(
    async (isStale: () => boolean) => {
      try {
        setLoading(true);
        const data = await endpoints.getPeladaFullDetails(peladaId);
        if (isStale()) return;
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
        if (isStale()) return;
        const message =
          err instanceof Error
            ? err.message
            : t("peladas.detail.error.load_failed");
        setError(message);
      } finally {
        if (!isStale()) setLoading(false);
      }
    },
    [peladaId, navigate, location.pathname, t],
  );

  useEffect(() => {
    let stale = false;
    fetchPelada(() => stale);
    return () => {
      stale = true;
    };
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
    <PeladaWizardLayout
      peladaId={peladaId}
      activeStep={0}
      title={t("peladas.formats.page_title")}
      titleTestId="pelada-format-page-title"
      backTo={organizationId ? `/organizations/${organizationId}` : "/groups"}
      backLabel={t("common.organization")}
      error={error}
      onDismissError={() => setError(null)}
      actions={
        <Button
          variant="contained"
          onClick={handleNext}
          disabled={saving}
          data-testid="wizard-next-to-teams"
        >
          {t("peladas.wizard.next_teams")}
        </Button>
      }
    >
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
    </PeladaWizardLayout>
  );
}
