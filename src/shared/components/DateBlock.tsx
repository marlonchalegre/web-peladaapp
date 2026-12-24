import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";

interface DateBlockProps {
  date: Date | null;
}

/** Day over month, set like a shirt number. */
export default function DateBlock({ date }: DateBlockProps) {
  const { t } = useTranslation();
  const month = date
    ?.toLocaleDateString(t("common.locale_code", "pt-BR"), { month: "short" })
    .replace(".", "");
  return (
    <Box sx={{ width: 40, textAlign: "center", flexShrink: 0 }}>
      <Box
        component="span"
        sx={{
          display: "block",
          fontSize: "1.75rem",
          lineHeight: 0.95,
          fontWeight: 800,
          fontStretch: "68%",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {date ? date.getDate() : "--"}
      </Box>
      <Box
        component="span"
        sx={{ fontSize: "0.8125rem", color: "text.secondary" }}
      >
        {month}
      </Box>
    </Box>
  );
}
