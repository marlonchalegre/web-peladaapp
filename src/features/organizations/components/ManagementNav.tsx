import { useEffect, useRef } from "react";
import { Box } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { GroupTabKey } from "./GroupTabsBar";
import {
  MANAGEMENT_SECTIONS,
  type ManagementSectionKey,
} from "../utils/managementSections";

interface ManagementNavProps {
  orgId: string;
  group: GroupTabKey;
  active: ManagementSectionKey;
  isAdmin: boolean;
}

/** Second level of the group navigation: only the siblings of this screen. */
export default function ManagementNav({
  orgId,
  group,
  active,
  isAdmin,
}: ManagementNavProps) {
  const { t } = useTranslation();
  const listRef = useRef<HTMLDivElement>(null);
  const items = MANAGEMENT_SECTIONS.filter(
    (section) => section.group === group && (isAdmin || !section.adminOnly),
  );

  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>("[aria-current='page']");
    if (!list || !current) return;
    list.scrollLeft =
      current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
  }, [active]);

  if (items.length < 2) return null;

  return (
    <Box
      component="nav"
      ref={listRef}
      aria-label={t("organizations.management.nav_label")}
      sx={{
        position: "relative",
        display: "flex",
        gap: 1,
        overflowX: "auto",
        scrollbarWidth: "none",
        "&::-webkit-scrollbar": { display: "none" },
        mx: { xs: -2, md: 0 },
        px: { xs: 2, md: 0 },
        py: 0.5,
      }}
    >
      {items.map((section) => {
        const isActive = section.key === active;
        return (
          <Box
            key={section.key}
            component={RouterLink}
            to={`/organizations/${orgId}/management?tab=${section.key}`}
            aria-current={isActive ? "page" : undefined}
            data-testid={`mgmt-tab-${section.key}`}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              flexShrink: 0,
              minHeight: 44,
              px: 2,
              borderRadius: "8px",
              border: "1px solid",
              borderColor: isActive ? "text.primary" : "divider",
              bgcolor: isActive ? "text.primary" : "background.paper",
              color: isActive ? "background.paper" : "text.primary",
              fontSize: "0.9375rem",
              fontWeight: 600,
              textDecoration: "none",
              "&:hover": {
                bgcolor: isActive ? "text.primary" : "action.hover",
              },
            }}
          >
            {t(section.labelKey)}
          </Box>
        );
      })}
    </Box>
  );
}
