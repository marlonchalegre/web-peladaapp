import { Button, Container, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../app/providers/AuthContext";
import BrandMark from "../components/BrandMark";

export default function NotFoundPage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  return (
    <Container sx={{ py: { xs: 8, md: 14 } }}>
      <Stack spacing={2} sx={{ maxWidth: 480, alignItems: "flex-start" }}>
        <BrandMark size={56} />
        <Typography variant="h1">
          {t("not_found.title", "Essa página não existe")}
        </Typography>
        <Typography sx={{ color: "text.secondary" }}>
          {t(
            "not_found.description",
            "O endereço pode ter mudado ou o link veio incompleto. Confira o link ou volte para o início.",
          )}
        </Typography>
        <Button
          component={RouterLink}
          to={isAuthenticated ? "/home" : "/"}
          variant="contained"
          size="large"
        >
          {t("common.back_to_home", "Voltar para o início")}
        </Button>
      </Stack>
    </Container>
  );
}
