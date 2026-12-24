import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";

/** First Tab stop of the app: jumps over the navigation to the content. */
export default function SkipLink({ targetId }: { targetId: string }) {
  const { t } = useTranslation();
  return (
    <Box
      component="a"
      href={`#${targetId}`}
      sx={{
        position: "fixed",
        top: 8,
        left: 8,
        zIndex: "tooltip",
        px: 2,
        py: 1.5,
        borderRadius: "14px",
        bgcolor: "text.primary",
        color: "background.paper",
        fontWeight: 700,
        "&:not(:focus)": { transform: "translateY(-200%)" },
      }}
    >
      {t("common.skip_to_content")}
    </Box>
  );
}
