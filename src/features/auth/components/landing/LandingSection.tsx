import type { ReactNode } from "react";
import { Box, Container, Typography } from "@mui/material";

interface LandingSectionProps {
  id: string;
  title: string;
  text: string;
  /** Puts the picture on the left on wide screens. */
  reversed?: boolean;
  surface?: "ground" | "paper";
  children: ReactNode;
}

/** One idea of the public page: heading, two sentences and the real screen. */
export default function LandingSection({
  id,
  title,
  text,
  reversed = false,
  surface = "ground",
  children,
}: LandingSectionProps) {
  return (
    <Box
      component="section"
      id={id}
      sx={{
        bgcolor: surface === "paper" ? "background.paper" : "transparent",
        py: { xs: 7, md: 12 },
        scrollMarginTop: 64,
      }}
    >
      <Container
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0,1fr)",
            md: reversed
              ? "minmax(0,7fr) minmax(0,5fr)"
              : "minmax(0,5fr) minmax(0,7fr)",
          },
          gap: { xs: 4, md: 8 },
          alignItems: "start",
        }}
      >
        <Box sx={{ order: { md: reversed ? 1 : 0 } }}>
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: "1.75rem", md: "2.5rem" },
              fontWeight: 800,
              fontStretch: "112%",
              letterSpacing: "-0.02em",
              lineHeight: 1.12,
              textWrap: "balance",
            }}
          >
            {title}
          </Typography>
          <Typography
            sx={{
              mt: 2,
              maxWidth: 440,
              fontSize: { xs: "1rem", md: "1.125rem" },
            }}
          >
            {text}
          </Typography>
        </Box>
        {children}
      </Container>
    </Box>
  );
}
