import { Paper, Stepper, Step, StepButton } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export interface PeladaWizardStepperProps {
  peladaId: string;
  activeStep: 0 | 1 | 2 | 3;
}

export default function PeladaWizardStepper({
  peladaId,
  activeStep,
}: PeladaWizardStepperProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const steps = [
    {
      label: t("peladas.wizard.step_format", "1. Formato"),
      path: `/peladas/${peladaId}/format`,
      testId: "wizard-step-format",
    },
    {
      label: t("peladas.wizard.step_teams", "2. Times"),
      path: `/peladas/${peladaId}`,
      testId: "wizard-step-teams",
    },
    {
      label: t("peladas.wizard.step_schedule", "3. Partidas"),
      path: `/peladas/${peladaId}/build-schedule`,
      testId: "wizard-step-schedule",
    },
    {
      label: t("peladas.wizard.step_summary", "4. Resumo e Iniciar"),
      path: `/peladas/${peladaId}/summary`,
      testId: "wizard-step-summary",
    },
  ];

  return (
    <Paper
      variant="outlined"
      data-testid="pelada-wizard-stepper"
      sx={{
        p: { xs: 1.5, sm: 2 },
        mb: 3,
        borderRadius: 4,
        bgcolor: "background.paper",
      }}
    >
      <Stepper nonLinear activeStep={activeStep} alternativeLabel>
        {steps.map((step, index) => (
          <Step key={step.path} completed={index < activeStep}>
            <StepButton
              data-testid={step.testId}
              onClick={() => {
                if (index !== activeStep) {
                  navigate(step.path);
                }
              }}
            >
              {step.label}
            </StepButton>
          </Step>
        ))}
      </Stepper>
    </Paper>
  );
}
