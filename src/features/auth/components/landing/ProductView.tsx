import type { ReactNode } from "react";
import { Box } from "@mui/material";

interface ProductViewProps {
  /** What the picture shows, for people who do not see it. */
  label: string;
  children: ReactNode;
}

/**
 * Shows the app's real components as a picture: nothing inside takes focus or
 * clicks, and screen readers get one description instead.
 */
export default function ProductView({ label, children }: ProductViewProps) {
  return (
    <Box role="img" aria-label={label} sx={{ minWidth: 0 }}>
      <Box inert sx={{ userSelect: "none" }}>
        {children}
      </Box>
    </Box>
  );
}
