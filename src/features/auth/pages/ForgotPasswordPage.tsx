import { useState } from "react";
import type { FormEvent } from "react";
import { TextField, Button, Typography, Alert } from "@mui/material";
import { forgotPassword } from "../../../shared/api/client";
import AuthShell from "../components/AuthShell";
import AuthLink from "../components/AuthLink";
import { useTranslation } from "react-i18next";
import { useAuthRedirect } from "../hooks/useAuthRedirect";

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const { redirectQuery } = useAuthRedirect();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await forgotPassword(email);
      setSuccess(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : t("auth.forgot_password.error.failed");
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  const backToLogin = (
    <Typography>
      <AuthLink
        to={`/login${redirectQuery}`}
        data-analytics-id="back-to-login-link"
      >
        {t("auth.forgot_password.link.back_to_login")}
      </AuthLink>
    </Typography>
  );

  if (success) {
    return (
      <AuthShell title={t("auth.forgot_password.title")}>
        <Alert severity="success">{t("auth.forgot_password.success")}</Alert>
        {backToLogin}
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={t("auth.forgot_password.title")}
      description={t("auth.forgot_password.description")}
      error={error}
      onSubmit={onSubmit}
    >
      <TextField
        id="email"
        label={t("auth.login.identifier")}
        type="text"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        fullWidth
        slotProps={{
          htmlInput: { "data-testid": "forgot-password-email" },
        }}
      />
      <Button
        type="submit"
        variant="contained"
        disabled={loading}
        size="large"
        data-testid="forgot-password-submit"
        data-analytics-id="forgot-password-submit-btn"
      >
        {loading
          ? t("auth.forgot_password.button.loading")
          : t("auth.forgot_password.button.submit")}
      </Button>
      {backToLogin}
    </AuthShell>
  );
}
