import { useState } from "react";
import type { FormEvent } from "react";
import { TextField, Button, Typography } from "@mui/material";
import { login } from "../../../shared/api/client";
import { useAuth } from "../../../app/providers/AuthContext";
import { useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import AuthLink from "../components/AuthLink";
import PasswordField from "../../../shared/components/PasswordField";
import { useTranslation } from "react-i18next";
import { useAuthRedirect } from "../hooks/useAuthRedirect";

export default function LoginPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { signIn } = useAuth();
  const { redirectPath, redirectQuery } = useAuthRedirect();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token, user } = await login(email, password);
      signIn(token, user);
      navigate(redirectPath);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : t("auth.login.error.failed");
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title={t("auth.login.title")} error={error} onSubmit={onSubmit}>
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
          htmlInput: { "data-testid": "login-email" },
        }}
      />
      <PasswordField
        id="password"
        label={t("common.fields.password")}
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        inputTestId="login-password"
      />
      <Button
        type="submit"
        variant="contained"
        disabled={loading}
        size="large"
        data-testid="login-submit"
        data-analytics-id="login-submit-btn"
      >
        {loading
          ? t("auth.login.button.loading")
          : t("auth.login.button.submit")}
      </Button>
      <Typography>
        {t("auth.login.link.new_user")}{" "}
        <AuthLink
          to={`/register${redirectQuery}`}
          data-analytics-id="register-link"
        >
          {t("auth.login.link.register")}
        </AuthLink>
      </Typography>
      <Typography>
        <AuthLink
          to={`/forgot-password${redirectQuery}`}
          data-testid="forgot-password-link"
          data-analytics-id="forgot-password-link"
        >
          {t("auth.login.link.forgot_password")}
        </AuthLink>
      </Typography>
    </AuthShell>
  );
}
