import type { ReactNode } from "react";
import { Box, Portal, useMediaQuery, useTheme } from "@mui/material";

interface ActionBarProps {
  children: ReactNode;
  /** Set when the bottom navigation is visible on this screen. */
  aboveNav?: boolean;
}

/**
 * The screen's main action. It must be the last thing on the page: the room it
 * reserves on phones is what keeps it from covering the end of the content. On phones it stays within thumb reach above the
 * bottom navigation; from `md` up it is a plain row at the end of the content.
 */
export default function ActionBar({
  children,
  aboveNav = true,
}: ActionBarProps) {
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down("md"));

  if (!isPhone) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 1,
          mt: 2,
        }}
      >
        {children}
      </Box>
    );
  }

  return (
    <>
      <Box aria-hidden="true" sx={{ height: 84, flexShrink: 0 }} />
      <Portal>
        <Box
          sx={{
            position: "fixed",
            left: 12,
            right: 12,
            bottom: `calc(${aboveNav ? 86 : 12}px + env(safe-area-inset-bottom))`,
            zIndex: 1040,
            borderRadius: "999px",
            bgcolor: "background.glass",
            backdropFilter: "blur(18px) saturate(1.6)",
            boxShadow: "var(--shadow-float)",
            p: 1,
            display: "flex",
            alignItems: "center",
            gap: 1,
            "& > .MuiButton-root": { flex: 1, minHeight: 48 },
            // Text at the edge needs to clear the round corner.
            "& > .MuiTypography-root:first-of-type": { pl: 2 },
          }}
        >
          {children}
        </Box>
      </Portal>
    </>
  );
}
