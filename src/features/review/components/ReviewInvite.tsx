import { Box, Typography, type SxProps, type Theme } from "@mui/material";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { reviewPath, reviewYearOn } from "../reviewSeason";

interface ReviewInviteProps {
  sx?: SxProps<Theme>;
}

/** The way into the year in review. Only there while the season closes. */
export default function ReviewInvite({ sx }: ReviewInviteProps) {
  const { t } = useTranslation();
  const year = reviewYearOn(new Date());
  if (!year) return null;

  return (
    <Box
      component={RouterLink}
      to={reviewPath(year)}
      data-testid="review-invite"
      sx={[
        {
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          flexWrap: { xs: "wrap", sm: "nowrap" },
          columnGap: 2,
          rowGap: 1.5,
          minHeight: 112,
          px: 2.5,
          py: 2,
          borderRadius: "28px",
          backgroundImage: "var(--gold-foil)",
          color: "gold.contrastText",
          textDecoration: "none",
          transition: "transform .25s cubic-bezier(0.34, 1.56, 0.64, 1)",
          "&:active": { transform: "scale(0.98)" },
          "&:hover [data-play]": { transform: "scale(1.1)" },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Typography
        component="span"
        sx={{
          fontSize: "4.5rem",
          fontWeight: 900,
          fontStretch: "62%",
          letterSpacing: "-0.02em",
          lineHeight: 0.8,
        }}
      >
        {year}
      </Typography>
      <Box
        component="span"
        sx={{
          minWidth: 0,
          // On phones the text takes the whole row under the year.
          order: { xs: 1, sm: 0 },
          flex: { xs: "1 0 100%", sm: 1 },
        }}
      >
        <Box
          component="span"
          sx={{
            display: "block",
            fontSize: "1.1875rem",
            fontWeight: 800,
            lineHeight: 1.15,
          }}
        >
          {t("review.invite.title")}
        </Box>
        <Box
          component="span"
          sx={{ display: "block", mt: 0.5, fontSize: "0.9375rem" }}
        >
          {t("review.invite.description")}
        </Box>
      </Box>
      <Box
        component="span"
        data-play
        sx={{
          display: "grid",
          placeItems: "center",
          width: 48,
          ml: "auto",
          height: 48,
          flexShrink: 0,
          borderRadius: "50%",
          bgcolor: "gold.contrastText",
          color: "gold.main",
          transition: "transform .25s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
      >
        <PlayArrowRoundedIcon />
      </Box>
    </Box>
  );
}
