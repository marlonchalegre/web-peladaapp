import { useLayoutEffect, useRef, useState } from "react";
import { Box, IconButton, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

export interface SubNavItem {
  key: string;
  label: string;
  to: string;
  count?: number;
  disabled?: boolean;
  testId?: string;
}

interface SubNavProps {
  label: string;
  items: SubNavItem[];
  active: string;
  /** Name of the group or pelada these tabs belong to. */
  title: string;
  /** Parent screen, reachable from the back button. */
  backTo: string;
  backLabel?: string;
}

/**
 * Where am I, how do I go back and what else is here: the context bar shared by
 * groups and peladas. On phones the tabs scroll sideways, stick to the top and
 * bring the current one into view.
 */
export default function SubNav({
  label,
  items,
  active,
  title,
  backTo,
  backLabel,
}: SubNavProps) {
  const { t } = useTranslation();
  const listRef = useRef<HTMLDivElement>(null);

  const [marker, setMarker] = useState<{ left: number; width: number }>();

  useLayoutEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>("[aria-current='page']");
    if (!list || !current) return;
    list.scrollLeft =
      current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
    const place = () =>
      setMarker({ left: current.offsetLeft, width: current.offsetWidth });
    place();
    // Labels change width when the font or a counter arrives.
    if (typeof ResizeObserver === "undefined") return;
    const sizes = new ResizeObserver(place);
    sizes.observe(current);
    sizes.observe(list);
    return () => sizes.disconnect();
  }, [active]);

  return (
    <>
      <Box
        sx={{
          display: { xs: "flex", md: "none" },
          alignItems: "center",
          gap: 0.5,
          bgcolor: "background.glass",
          px: 1,
          pt: "env(safe-area-inset-top)",
          minHeight: 52,
        }}
      >
        <IconButton
          component={RouterLink}
          to={backTo}
          aria-label={
            backLabel
              ? t("navigation.back_to", "Voltar para {{name}}", {
                  name: backLabel,
                })
              : t("common.back", "Voltar")
          }
          data-testid="context-back-button"
          sx={{ color: "text.primary" }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography noWrap sx={{ fontWeight: 700, minWidth: 0 }}>
          {title}
        </Typography>
      </Box>
      <Box
        component="nav"
        aria-label={label}
        sx={{
          width: "100%",
          bgcolor: "background.glass",
          backdropFilter: "blur(18px) saturate(1.6)",
          position: { xs: "sticky", md: "static" },
          top: 0,
          zIndex: 1050,
        }}
      >
        <Box
          ref={listRef}
          sx={{
            position: "relative",
            maxWidth: 1184,
            mx: "auto",
            px: { xs: 0.5, md: 4 },
            display: "flex",
            alignItems: "center",
            overflowX: "auto",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          {marker && (
            <Box
              aria-hidden="true"
              sx={{
                position: "absolute",
                left: 0,
                top: 6,
                height: 36,
                width: marker.width,
                borderRadius: "999px",
                bgcolor: "text.primary",
                transform: `translateX(${marker.left}px)`,
                transition:
                  "transform .45s cubic-bezier(0.16, 1, 0.3, 1), width .45s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            />
          )}
          <Box
            component={RouterLink}
            to={backTo}
            sx={{
              display: { xs: "none", md: "inline-flex" },
              alignItems: "center",
              gap: 1,
              flexShrink: 0,
              maxWidth: 260,
              minHeight: 44,
              mr: 1.5,
              pr: 2.5,
              fontWeight: 700,
              fontSize: "0.9375rem",
              color: "text.primary",
              textDecoration: "none",
              borderRight: "1px solid",
              borderColor: "divider",
              "&:hover": { color: "primary.main" },
            }}
          >
            <ArrowBackIcon sx={{ fontSize: 18 }} />
            <Box
              component="span"
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </Box>
          </Box>
          {items.map((item) => {
            const isActive = item.key === active;
            return (
              <Box
                key={item.key}
                component={item.disabled ? "span" : RouterLink}
                {...(item.disabled
                  ? { role: "link", "aria-disabled": true }
                  : { to: item.to })}
                aria-current={isActive ? "page" : undefined}
                data-testid={item.testId}
                sx={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.75,
                  flexShrink: 0,
                  minHeight: 48,
                  px: 1.75,
                  fontSize: "0.9375rem",
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? "background.paper" : "text.secondary",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  transition: "color .25s ease",
                  opacity: item.disabled ? 0.5 : 1,
                  cursor: item.disabled ? "not-allowed" : "pointer",
                  "&:hover": {
                    color: isActive ? "background.paper" : "text.primary",
                  },
                  "&:focus-visible": { outlineOffset: "-3px" },
                }}
              >
                {item.label}
                {item.count ? (
                  <Box
                    component="span"
                    sx={{
                      fontSize: "0.8125rem",
                      fontWeight: 600,
                      opacity: 0.75,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {item.count}
                  </Box>
                ) : null}
              </Box>
            );
          })}
        </Box>
      </Box>
    </>
  );
}
