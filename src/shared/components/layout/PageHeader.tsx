import type { ReactNode } from "react";
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

export interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Route of the parent screen. Omit on top-level screens. */
  backTo?: string;
  /** Name of the parent screen, read by screen readers. */
  backLabel?: string;
  actions?: ReactNode;
  titleTestId?: string;
  /** Set below a tab bar, which already sticks and holds the way back. */
  underNav?: boolean;
}

/**
 * The one page header of the app: back, title and actions. On phones it sticks
 * to the top, so the way back never depends on a clipped breadcrumb.
 */
export default function PageHeader({
  title,
  subtitle,
  backTo,
  backLabel,
  actions,
  titleTestId,
  underNav = false,
}: PageHeaderProps) {
  const { t } = useTranslation();
  const back = backLabel
    ? t("navigation.back_to", "Voltar para {{name}}", { name: backLabel })
    : t("common.back", "Voltar");

  return (
    <Box
      component="header"
      sx={{
        position: { xs: underNav ? "static" : "sticky", md: "static" },
        top: 0,
        zIndex: 1050,
        bgcolor: "background.default",
        mx: { xs: -2, md: 0 },
        px: { xs: 2, md: 0 },
        pt: {
          xs: underNav ? 2.5 : "calc(8px + env(safe-area-inset-top))",
          md: 4,
        },
        pb: { xs: underNav ? 2 : 1, md: 3 },
        display: "flex",
        alignItems: "center",
        gap: 1,
        minHeight: { xs: 60, md: "auto" },
      }}
    >
      {backTo && (
        <IconButton
          component={RouterLink}
          to={backTo}
          aria-label={back}
          data-testid="page-back-button"
          sx={{ ml: -1.25, color: "text.primary" }}
        >
          <ArrowBackIcon />
        </IconButton>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="h1"
          data-testid={titleTestId}
          sx={{
            fontSize: { xs: "1.25rem", md: "2rem" },
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            component="div"
            variant="body2"
            sx={{ color: "text.secondary", mt: 0.25 }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && (
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}
        >
          {actions}
        </Box>
      )}
    </Box>
  );
}
