import type { ReactNode } from "react";
import { Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

interface AuthLinkProps {
  to: string;
  children: ReactNode;
  "data-testid"?: string;
  "data-analytics-id"?: string;
}

/** Text link between the screens outside the app, tall enough to tap. */
export default function AuthLink(props: AuthLinkProps) {
  return (
    <Link
      component={RouterLink}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        minHeight: 44,
        fontWeight: 600,
      }}
      {...props}
    />
  );
}
