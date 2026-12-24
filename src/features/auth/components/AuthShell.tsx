import type { FormEventHandler, ReactNode } from "react";
import { Alert, Box, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import BrandLogo from "../../../shared/components/BrandLogo";
import LivePitch from "../../../shared/scene/LivePitch";

interface AuthShellProps {
  title: ReactNode;
  description?: ReactNode;
  error?: string | null;
  /** Turns the content into a form. */
  onSubmit?: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
}

/** Every screen outside the app: brand and way back on top, one form. */
export default function AuthShell({
  title,
  description,
  error,
  onSubmit,
  children,
}: AuthShellProps) {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        flex: 1,
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0,1fr)",
          md: "minmax(0,1fr) minmax(0,1fr)",
        },
      }}
    >
      <Box
        data-surface="pitch"
        sx={{
          display: { xs: "none", md: "flex" },
          position: "relative",
          overflow: "hidden",
          flexDirection: "column",
          bgcolor: "pitch.dark",
          color: "hero.text",
          p: 6,
        }}
      >
        <LivePitch far={0.4} />
        <Typography
          sx={{
            position: "relative",
            maxWidth: 480,
            mx: "auto",
            textAlign: "center",
            textWrap: "balance",
            fontSize: "2.5rem",
            fontWeight: 900,
            fontStretch: "118%",
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          {t("auth.shell.line")}
        </Typography>
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          px: { xs: 2, sm: 4 },
          pt: "calc(8px + env(safe-area-inset-top))",
          pb: 5,
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 420, mx: "auto" }}>
          <BrandLogo to="/" />
        </Box>
        <Stack
          component={onSubmit ? "form" : "div"}
          onSubmit={onSubmit as FormEventHandler | undefined}
          spacing={2}
          sx={{
            width: "100%",
            maxWidth: 420,
            mx: "auto",
            my: { xs: 0, md: "auto" },
            pt: { xs: 4, md: 3 },
          }}
        >
          <Box>
            <Typography variant="h1">{title}</Typography>
            {description && (
              <Typography sx={{ color: "text.secondary", mt: 1 }}>
                {description}
              </Typography>
            )}
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
          {children}
        </Stack>
      </Box>
    </Box>
  );
}
