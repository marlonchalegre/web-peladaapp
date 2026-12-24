import { Box, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import BrandMark from "./BrandMark";

interface BrandLogoProps {
  to?: string;
  size?: number;
  color?: string;
}

export default function BrandLogo({
  to = "/home",
  size = 32,
  color = "text.primary",
}: BrandLogoProps) {
  const { t } = useTranslation();
  return (
    <Box
      component={RouterLink}
      to={to}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1.25,
        minHeight: 44,
        flexShrink: 0,
        color,
        textDecoration: "none",
        borderRadius: 2,
      }}
    >
      <BrandMark size={size} />
      <Typography
        component="span"
        sx={{
          fontWeight: 800,
          fontStretch: "112%",
          fontSize: "1rem",
          letterSpacing: "-0.02em",
          whiteSpace: "nowrap",
        }}
      >
        {t("navigation.app_name", "Minha Pelada")}
      </Typography>
    </Box>
  );
}
