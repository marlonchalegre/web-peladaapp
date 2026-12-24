import { useState } from "react";
import type { FormEvent } from "react";
import { TextField, Button, Typography, MenuItem } from "@mui/material";
import { register, login } from "../../../shared/api/client";
import { useAuth } from "../../../app/providers/AuthContext";
import { useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import AuthLink from "../components/AuthLink";
import PasswordField from "../../../shared/components/PasswordField";
import { useTranslation } from "react-i18next";
import { getLocalizedErrorMessage } from "../../../shared/utils/error-handler";
import { PhoneInput } from "../../../shared/components/PhoneInput";
import { useAuthRedirect } from "../hooks/useAuthRedirect";

const POSITIONS = ["Striker", "Midfielder", "Defender", "Goalkeeper"];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { signIn } = useAuth();
  const { redirectPath, redirectQuery } = useAuthRedirect();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [position, setPosition] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(
        name,
        username,
        email || undefined,
        password,
        position || undefined,
        phone || undefined,
      );
      const { token, user } = await login(username, password);
      signIn(token, user);
      navigate(redirectPath);
    } catch (error: unknown) {
      console.error("Registration/Login failed:", error);
      setError(
        getLocalizedErrorMessage(error, t, "auth.register.error.failed"),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title={t("auth.register.title")}
      error={error}
      onSubmit={onSubmit}
    >
      <TextField
        id="name"
        label={t("common.fields.name")}
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        fullWidth
        autoFocus
        slotProps={{
          htmlInput: { "data-testid": "register-name" },
        }}
      />
      <TextField
        id="username"
        label={t("common.fields.username")}
        autoComplete="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
        fullWidth
        slotProps={{
          htmlInput: { "data-testid": "register-username" },
        }}
      />
      <TextField
        id="email"
        label={t("common.fields.email") + " (" + t("common.optional") + ")"}
        type="text"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        fullWidth
        slotProps={{
          htmlInput: { "data-testid": "register-email" },
        }}
      />
      <PhoneInput
        id="phone"
        label={t("common.fields.phone") + " (" + t("common.optional") + ")"}
        value={phone}
        onChange={(val) => setPhone(val)}
        fullWidth
        data-testid="register-phone"
      />
      <PasswordField
        id="password"
        label={t("common.fields.password")}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        inputTestId="register-password"
      />
      <TextField
        id="position"
        select
        label={t("common.fields.position")}
        value={position}
        onChange={(e) => setPosition(e.target.value)}
        fullWidth
        data-testid="register-position-select"
      >
        <MenuItem value="">
          <em>{t("common.select_placeholder")}</em>
        </MenuItem>
        {POSITIONS.map((pos) => (
          <MenuItem
            key={pos}
            value={pos}
            data-testid={`position-option-${pos}`}
          >
            {t(`common.positions.${pos.toLowerCase()}`)}
          </MenuItem>
        ))}
      </TextField>
      <Button
        type="submit"
        variant="contained"
        disabled={loading}
        size="large"
        data-testid="register-submit"
      >
        {loading
          ? t("auth.register.button.loading")
          : t("auth.register.button.submit")}
      </Button>
      <Typography>
        {t("auth.register.link.existing_user")}{" "}
        <AuthLink to={`/login${redirectQuery}`}>
          {t("auth.register.link.login")}
        </AuthLink>
      </Typography>
    </AuthShell>
  );
}
