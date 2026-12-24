import type { ReactNode } from "react";
import { Box, Typography, type SxProps, type Theme } from "@mui/material";
import { rise } from "../../utils/motion";

interface SectionProps {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  /** Removes the inner padding, for lists that draw their own rows. */
  flush?: boolean;
  /** Set when this section is the whole screen: its title becomes the h1. */
  isPage?: boolean;
  sx?: SxProps<Theme>;
  "data-testid"?: string;
}

/** The one card of the app: heading outside, content on paper. */
export default function Section({
  id,
  title,
  description,
  action,
  children,
  flush = false,
  isPage = false,
  sx,
  "data-testid": testId,
}: SectionProps) {
  return (
    <Box
      component="section"
      id={id}
      data-testid={testId}
      sx={[
        {
          minWidth: 0,
          scrollMarginTop: 72,
          animation: rise(),
          "&:nth-of-type(2)": { animationDelay: "70ms" },
          "&:nth-of-type(3)": { animationDelay: "140ms" },
          "&:nth-of-type(n+4)": { animationDelay: "210ms" },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {(title || action) && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: isPage ? "wrap" : "nowrap",
            columnGap: 2,
            rowGap: 1.5,
            minHeight: 36,
            mb: isPage ? 2 : 1.25,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant={isPage ? "h1" : "h3"}
              component={isPage ? "h1" : "h2"}
              sx={isPage ? { fontSize: { xs: "1.75rem", md: "2.25rem" } } : {}}
            >
              {title}
            </Typography>
            {description && (
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {description}
              </Typography>
            )}
          </Box>
          {action}
        </Box>
      )}
      <Box
        sx={{
          bgcolor: "background.paper",
          boxShadow: "var(--shadow-card)",
          borderRadius: "20px",
          overflow: "hidden",
          p: flush ? 0 : { xs: 2, sm: 2.5 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
