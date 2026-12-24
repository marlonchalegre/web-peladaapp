import type { ReactNode } from "react";
import { Box, Portal, useMediaQuery, useTheme } from "@mui/material";

interface ActionBarProps {
  children: ReactNode;
  /** Set when the bottom navigation is visible on this screen. */
  aboveNav?: boolean;
}

/**
 * The screen's main action. On phones it stays within thumb reach above the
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
      <Box aria-hidden="true" sx={{ height: 76, flexShrink: 0 }} />
      <Portal>
        <Box
          sx={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: `calc(${aboveNav ? 64 : 0}px + env(safe-area-inset-bottom))`,
            zIndex: 1040,
            bgcolor: "background.paper",
            borderTop: "1px solid",
            borderColor: "divider",
            px: 2,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            gap: 1,
            "& > .MuiButton-root": { flex: 1, minHeight: 48 },
          }}
        >
          {children}
        </Box>
      </Portal>
    </>
  );
}
