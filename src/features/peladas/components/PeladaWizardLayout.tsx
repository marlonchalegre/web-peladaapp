import type { ReactNode } from "react";
import { Alert, Container } from "@mui/material";
import { useTranslation } from "react-i18next";
import ActionBar from "../../../shared/components/layout/ActionBar";
import PageHeader from "../../../shared/components/layout/PageHeader";
import PeladaWizardStepper, {
  type PeladaWizardStepperProps,
} from "./PeladaWizardStepper";

interface PeladaWizardLayoutProps extends PeladaWizardStepperProps {
  title: string;
  subtitle?: string;
  /** Previous step, or the group on the first one. */
  backTo: string;
  backLabel?: string;
  titleTestId?: string;
  error?: string | null;
  onDismissError?: () => void;
  /** Buttons of the step; the one that moves forward comes last. */
  actions: ReactNode;
  children: ReactNode;
}

/** Frame shared by every step that takes a pelada from open to kick-off. */
export default function PeladaWizardLayout({
  peladaId,
  activeStep,
  title,
  subtitle,
  backTo,
  backLabel,
  titleTestId,
  error,
  onDismissError,
  actions,
  children,
}: PeladaWizardLayoutProps) {
  const { t } = useTranslation();

  return (
    <Container maxWidth="md" sx={{ pb: 4 }}>
      <PageHeader
        title={title}
        subtitle={subtitle}
        backTo={backTo}
        backLabel={backLabel ?? t("peladas.wizard.previous_step")}
        titleTestId={titleTestId}
      />
      <PeladaWizardStepper peladaId={peladaId} activeStep={activeStep} />
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={onDismissError}>
          {error}
        </Alert>
      )}
      {children}
      <ActionBar>{actions}</ActionBar>
    </Container>
  );
}
