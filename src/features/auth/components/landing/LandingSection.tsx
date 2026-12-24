import type { ReactNode } from "react";
import { Box, Container, Typography } from "@mui/material";

interface LandingSectionProps {
  id: string;
  title: string;
  text: string;
  /** `beside` puts the picture on the right; `below` gives it the full width. */
  picture?: "beside" | "below";
  surface?: "ground" | "paper";
  children: ReactNode;
}

/** One idea of the public page: heading, two sentences and the real screen. */
export default function LandingSection({
  id,
  title,
  text,
  picture = "beside",
  surface = "ground",
  children,
}: LandingSectionProps) {
  const beside = picture === "beside";
  return (
    <Box
      component="section"
      id={id}
      sx={{
        bgcolor: surface === "paper" ? "background.paper" : "transparent",
        py: { xs: 9, md: 15 },
        scrollMarginTop: 0,
      }}
    >
      <Container
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0,1fr)",
            md: beside ? "minmax(0,5fr) minmax(0,6fr)" : "minmax(0,1fr)",
          },
          gap: { xs: 4, md: beside ? 10 : 6 },
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0,1fr)",
              md: beside ? "minmax(0,1fr)" : "minmax(0,7fr) minmax(0,4fr)",
            },
            columnGap: 10,
            rowGap: { xs: 2, md: 3 },
            alignItems: "end",
          }}
        >
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: "2.25rem", md: "3.75rem" },
              fontWeight: 900,
              fontStretch: "118%",
              letterSpacing: "-0.035em",
              lineHeight: 0.98,
              textWrap: "balance",
            }}
          >
            {title}
          </Typography>
          <Typography
            sx={{
              maxWidth: 440,
              fontSize: { xs: "1.0625rem", md: "1.1875rem" },
              color: "text.secondary",
            }}
          >
            {text}
          </Typography>
        </Box>
        <Box sx={{ minWidth: 0 }}>{children}</Box>
      </Container>
    </Box>
  );
}
