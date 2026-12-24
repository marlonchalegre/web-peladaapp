import { useState } from "react";
import type { FormEvent } from "react";
import { TextField, Button, Typography, MenuItem } from "@mui/material";
import { useAuth } from "../../../app/providers/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import AuthLink from "../components/AuthLink";
import PasswordField from "../../../shared/components/PasswordField";
import { useTranslation } from "react-i18next";
import { api } from "../../../shared/api/client";
import { createApi } from "../../../shared/api/endpoints";
import { PhoneInput } from "../../../shared/components/PhoneInput";
import { useAuthRedirect } from "../hooks/useAuthRedirect";

const endpoints = createApi(api);

const POSITIONS = ["Striker", "Midfielder", "Defender", "Goalkeeper"];

export default function FirstAccessPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { signIn } = useAuth();
  const { redirectPath, redirectQuery } = useAuthRedirect();
  const [searchParams] = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState(() => {
    return searchParams.get("email") || "";
  });
  const [username, setUsername] = useState(() => {
    const emailParam = searchParams.get("email");
    if (emailParam && !emailParam.includes("@")) {
      return emailParam;
    }
    return "";
  });
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [position, setPosition] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const tokenParam = searchParams.get("token") || "";
    try {
      const { token: authToken, user } = await endpoints.firstAccess({
        name,
        username,
        email,
        password,
        token: tokenParam,
        phone: phone || undefined,
        position: position || undefined,
      });
      signIn(authToken, user);
      navigate(redirectPath);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : t("auth.first_access.error.failed");
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title={t("auth.first_access.title")}
      description={t("auth.first_access.description")}
      error={error}
      onSubmit={onSubmit}
    >
      <TextField
        id="email"
        label={t("common.fields.email")}
        type="text"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        fullWidth
        disabled={!!searchParams.get("email") && email.includes("@")}
        slotProps={{
          htmlInput: { "data-testid": "first-access-email" },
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
          htmlInput: { "data-testid": "first-access-username" },
        }}
      />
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
          htmlInput: { "data-testid": "first-access-name" },
        }}
      />
      <PhoneInput
        id="phone"
        label={t("common.fields.phone") + " (" + t("common.optional") + ")"}
        value={phone}
        onChange={(val) => setPhone(val)}
        fullWidth
        data-testid="first-access-phone"
      />
      <PasswordField
        id="password"
        label={t("common.fields.password")}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        inputTestId="first-access-password"
      />
      <TextField
        id="position"
        select
        label={t("common.fields.position")}
        value={position}
        onChange={(e) => setPosition(e.target.value)}
        fullWidth
        data-testid="first-access-position-select"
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
        data-testid="first-access-submit"
      >
        {loading
          ? t("auth.first_access.button.loading")
          : t("auth.first_access.button.submit")}
      </Button>
      <Typography>
        <AuthLink to={`/login${redirectQuery}`}>
          {t("auth.register.link.login")}
        </AuthLink>
      </Typography>
    </AuthShell>
  );
}
