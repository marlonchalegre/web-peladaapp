import type { ReactNode } from "react";
import {
  Box,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MATCH_TABS, type MatchTabKey } from "./matchTabs";

interface MatchTopBarProps {
  title: string;
  backTo: string;
  backLabel?: string;
  active: MatchTabKey;
  onChange: (tab: MatchTabKey) => void;
  /** Marks the first tab while a match is being played. */
  isLive: boolean;
  tools: ReactNode;
}

/**
 * The only bar of a pelada in progress: way back, views and session clock. One
 * row on desktop; on phones the views stick to the top while the rest scrolls.
 */
export default function MatchTopBar({
  title,
  backTo,
  backLabel,
  active,
  onChange,
  isLive,
  tools,
}: MatchTopBarProps) {
  const { t } = useTranslation();
  const isPhone = useMediaQuery(useTheme().breakpoints.down("md"));
  const toolRow = (
    <Box
      sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}
    >
      {tools}
    </Box>
  );

  return (
    <Box
      sx={{
        display: { xs: "contents", md: "block" },
        bgcolor: "background.glass",
      }}
    >
      <Box
        sx={{
          display: { xs: "contents", md: "flex" },
          alignItems: "center",
          gap: 2,
          width: "100%",
          maxWidth: 1184,
          mx: "auto",
          px: 4,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            bgcolor: { xs: "background.glass", md: "transparent" },
            minHeight: 56,
            minWidth: 0,
            px: { xs: 1, md: 0 },
            pt: { xs: "env(safe-area-inset-top)", md: 0 },
            flex: { md: "0 1 auto" },
          }}
        >
          <IconButton
            component={RouterLink}
            to={backTo}
            aria-label={
              backLabel
                ? t("navigation.back_to", { name: backLabel })
                : t("common.back")
            }
            data-testid="context-back-button"
            sx={{ color: "text.primary", ml: { md: -1.25 } }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Typography
            noWrap
            sx={{ fontWeight: 700, minWidth: 0, flex: { xs: 1, md: "none" } }}
          >
            {title}
          </Typography>
          {isPhone && toolRow}
        </Box>
        <Box
          sx={{
            flex: { md: 1 },
            minWidth: 0,
            position: { xs: "sticky", md: "static" },
            top: 0,
            zIndex: 1050,
            bgcolor: { xs: "background.glass", md: "transparent" },
            backdropFilter: { xs: "blur(18px) saturate(1.6)", md: "none" },
          }}
        >
          <Box
            role="tablist"
            aria-label={t("peladas.matches.views_label", "Telas da partida")}
            sx={{
              display: "flex",
              overflowX: "auto",
              px: { xs: 0.5, md: 0 },
              scrollbarWidth: "none",
              "&::-webkit-scrollbar": { display: "none" },
            }}
          >
            {MATCH_TABS.map((tab) => {
              const selected = tab.key === active;
              return (
                <Box
                  key={tab.key}
                  component="button"
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={tab.testId}
                  onClick={() => onChange(tab.key)}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 0.75,
                    flex: { xs: "1 0 auto", md: "none" },
                    minHeight: { xs: 48, md: 56 },
                    px: { xs: 1.25, md: 1.75 },
                    border: 0,
                    bgcolor: "transparent",
                    fontFamily: "inherit",
                    fontSize: "0.9375rem",
                    fontWeight: selected ? 700 : 500,
                    position: "relative",
                    zIndex: 0,
                    color: selected ? "background.paper" : "text.secondary",
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                    transition: "color .25s ease",
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      zIndex: -1,
                      insetInline: 0,
                      top: "50%",
                      height: 36,
                      mt: "-18px",
                      borderRadius: "999px",
                      bgcolor: "text.primary",
                      opacity: selected ? 1 : 0,
                      transform: selected ? "none" : "scale(0.8)",
                      transition: "opacity .2s ease, transform .35s ease",
                    },
                    "&:hover": {
                      color: selected ? "background.paper" : "text.primary",
                    },
                    "&:focus-visible": { outlineOffset: "-3px" },
                  }}
                >
                  {tab.key === "live" && isLive && (
                    <Box
                      component="span"
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: "secondary.main",
                      }}
                    />
                  )}
                  {t(tab.labelKey)}
                </Box>
              );
            })}
          </Box>
        </Box>
        {!isPhone && toolRow}
      </Box>
    </Box>
  );
}
