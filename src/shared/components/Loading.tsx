import { Box, Container, Skeleton } from "@mui/material";
import { useTranslation } from "react-i18next";

interface LoadingProps {
  message?: string;
  fullScreen?: boolean;
}

/** The outline of a screen while its data arrives, so nothing jumps after. */
export const Loading = ({ message, fullScreen = false }: LoadingProps) => {
  const { t } = useTranslation();
  return (
    <Container
      role="status"
      aria-live="polite"
      aria-busy="true"
      sx={{ py: 3, minHeight: fullScreen ? "100vh" : "50vh" }}
    >
      <Box component="span" className="sr-only">
        {message ?? t("common.loading", "Carregando...")}
      </Box>
      <Box aria-hidden="true">
        <Skeleton variant="text" width="46%" sx={{ fontSize: "2rem", mb: 2 }} />
        <Skeleton variant="rounded" height={168} sx={{ mb: 2 }} />
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} variant="rounded" height={64} sx={{ mb: 1 }} />
        ))}
      </Box>
    </Container>
  );
};
