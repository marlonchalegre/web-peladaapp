import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";

interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}

/** What is missing, why, and the one thing to do about it. */
export default function EmptyState({
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <Box sx={{ py: 5, px: 2, textAlign: "center" }}>
      <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
      {description && (
        <Typography
          variant="body2"
          sx={{ color: "text.secondary", mt: 0.5, mx: "auto", maxWidth: 380 }}
        >
          {description}
        </Typography>
      )}
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  );
}
