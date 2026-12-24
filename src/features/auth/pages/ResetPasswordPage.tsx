import { useState } from "react";
import type { FormEvent } from "react";
import { Button, Typography, Alert } from "@mui/material";
import { resetPassword } from "../../../shared/api/client";
import {
  Link as RouterLink,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import AuthShell from "../components/AuthShell";
import AuthLink from "../components/AuthLink";
import PasswordField from "../../../shared/components/PasswordField";
import { useTranslation } from "react-i18next";
import { useAuthRedirect } from "../hooks/useAuthRedirect";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  useAuthRedirect();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError(t("auth.reset_password.error.invalid_token"));
      return;
    }

    if (password !== confirmPassword) {
      setError(t("user.profile.error.password_mismatch"));
      return;
    }

    setLoading(true);
    try {
      await resetPassword(token, password);
      setSuccess(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : t("auth.reset_password.error.failed");
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <AuthShell
        title={t("auth.reset_password.title")}
        error={t("auth.reset_password.error.invalid_token")}
      >
        <Button
          component={RouterLink}
          to="/forgot-password"
          variant="contained"
          size="large"
        >
          {t("auth.reset_password.request_new")}
        </Button>
        <Typography>
          <AuthLink to="/login">
            {t("auth.forgot_password.link.back_to_login")}
          </AuthLink>
        </Typography>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={t("auth.reset_password.title")}
      description={t("auth.reset_password.description")}
      error={error}
      onSubmit={onSubmit}
    >
      {success && (
        <Alert severity="success">{t("auth.reset_password.success")}</Alert>
      )}
      <PasswordField
        id="password"
        label={t("common.fields.password")}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={success}
        inputTestId="reset-password-input"
      />
      <PasswordField
        id="confirm-password"
        label={t("user.profile.field.confirm_password")}
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        disabled={success}
        inputTestId="reset-password-confirm"
      />
      <Button
        type="submit"
        variant="contained"
        disabled={loading || success}
        size="large"
        data-testid="reset-password-submit"
        data-analytics-id="reset-password-submit-btn"
      >
        {loading
          ? t("auth.reset_password.button.loading")
          : t("auth.reset_password.button.submit")}
      </Button>
    </AuthShell>
  );
}
