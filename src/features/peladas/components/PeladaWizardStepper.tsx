import { Box } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

export interface PeladaWizardStepperProps {
  peladaId: string;
  activeStep: 0 | 1 | 2 | 3;
}

/** The four steps to start a pelada, slim enough to sit above any of them. */
export default function PeladaWizardStepper({
  peladaId,
  activeStep,
}: PeladaWizardStepperProps) {
  const { t } = useTranslation();
  const base = `/peladas/${peladaId}`;

  const steps = [
    {
      label: t("peladas.wizard.step_format", "Formato"),
      path: `${base}/format`,
      testId: "wizard-step-format",
    },
    {
      label: t("peladas.wizard.step_teams", "Times"),
      path: base,
      testId: "wizard-step-teams",
    },
    {
      label: t("peladas.wizard.step_schedule", "Partidas"),
      path: `${base}/build-schedule`,
      testId: "wizard-step-schedule",
    },
    {
      label: t("peladas.wizard.step_summary", "Início"),
      path: `${base}/summary`,
      testId: "wizard-step-summary",
    },
  ];

  return (
    <Box
      component="ol"
      data-testid="pelada-wizard-stepper"
      aria-label={t(
        "peladas.wizard.aria_label",
        "Passos para iniciar a pelada",
      )}
      sx={{
        listStyle: "none",
        m: 0,
        p: 0,
        mb: { xs: 2, md: 3 },
        display: "grid",
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
        gap: { xs: 0.75, md: 1.5 },
      }}
    >
      {steps.map((step, index) => {
        const isActive = index === activeStep;
        const isDone = index < activeStep;
        return (
          <li key={step.path}>
            <Box
              component={RouterLink}
              to={step.path}
              data-testid={step.testId}
              aria-current={isActive ? "step" : undefined}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                minHeight: 44,
                borderTop: "4px solid",
                borderColor: isActive || isDone ? "primary.main" : "divider",
                fontSize: { xs: "0.8125rem", md: "0.9375rem" },
                fontWeight: isActive ? 700 : 500,
                color: isActive ? "text.primary" : "text.secondary",
                textDecoration: "none",
                "&:hover": { color: "text.primary" },
              }}
            >
              {isDone ? (
                <CheckIcon sx={{ fontSize: 16, color: "primary.main" }} />
              ) : (
                <span>{index + 1}.</span>
              )}
              {step.label}
            </Box>
          </li>
        );
      })}
    </Box>
  );
}
