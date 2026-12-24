import { Box, Typography } from "@mui/material";
import {
  Check as CheckIcon,
  LockOutlined as LockIcon,
} from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import Section from "./layout/Section";

export interface PremiumFeatureLockProps {
  title: string;
  description: string;
  benefits?: string[];
}

/** Explains a feature the group does not have yet, and who can turn it on. */
export function PremiumFeatureLock({
  title,
  description,
  benefits = [],
}: PremiumFeatureLockProps) {
  const { t } = useTranslation();

  return (
    <Section sx={{ maxWidth: 640 }}>
      <LockIcon sx={{ color: "text.secondary", mb: 1 }} />
      <Typography component="h2" variant="h5" sx={{ mb: 1 }}>
        {title}
      </Typography>
      <Typography color="text.secondary">{description}</Typography>

      {benefits.length > 0 && (
        <Box
          component="ul"
          sx={{ listStyle: "none", p: 0, my: 2.5, display: "grid", gap: 1.25 }}
        >
          {benefits.map((benefit) => (
            <Box
              component="li"
              key={benefit}
              sx={{ display: "flex", gap: 1.25, alignItems: "flex-start" }}
            >
              <CheckIcon color="primary" fontSize="small" sx={{ mt: "2px" }} />
              <Typography>{benefit}</Typography>
            </Box>
          ))}
        </Box>
      )}

      <Typography variant="body2" color="text.secondary">
        {t("common.premium.activation_notice")}
      </Typography>
    </Section>
  );
}
