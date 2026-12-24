import { useRef, type PointerEvent } from "react";
import { Box, Typography, keyframes } from "@mui/material";
import { SecureAvatar } from "../../../shared/components/SecureAvatar";
import {
  EASE_OUT,
  prefersReducedMotion,
  rise,
} from "../../../shared/utils/motion";

export interface PlayerCardStat {
  key: string;
  label: string;
  value: string | number;
}

interface PlayerCardProps {
  userId: string;
  avatarFilename: string | null;
  initials: string;
  name: string;
  username: string;
  position: string | null;
  rating: PlayerCardStat;
  stats: PlayerCardStat[];
}

const SHAPE =
  "polygon(0 6%, 12% 6%, 20% 0, 80% 0, 88% 6%, 100% 6%, 100% 84%, 50% 100%, 0 84%)";

/** Brushed metal, with the light where the pointer is. */
const SHEEN =
  "repeating-linear-gradient(115deg, rgba(255,255,255,0.55) 0 2px, transparent 2px 11px), radial-gradient(60% 60% at var(--light, 30%) 30%, #ffffff, transparent)";

const deal = keyframes({
  from: { opacity: 0, transform: "rotateY(-150deg) scale(0.7)" },
});
const shine = keyframes({
  "0%": { transform: "translateX(-130%) skewX(-18deg)" },
  "100%": { transform: "translateX(230%) skewX(-18deg)" },
});

/** The player as a collectable card. It turns towards the pointer. */
export default function PlayerCard({
  userId,
  avatarFilename,
  initials,
  name,
  username,
  position,
  rating,
  stats,
}: PlayerCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card || event.pointerType !== "mouse" || prefersReducedMotion())
      return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.style.transform = `rotateY(${x * 22}deg) rotateX(${y * -18}deg)`;
    card.style.setProperty("--light", `${(x + 0.5) * 100}%`);
  };
  const rest = () => {
    cardRef.current?.style.removeProperty("transform");
    cardRef.current?.style.removeProperty("--light");
  };

  return (
    <Box
      data-testid="player-card"
      onPointerMove={tilt}
      onPointerLeave={rest}
      sx={{ perspective: "1100px", width: "100%", maxWidth: 304, mx: "auto" }}
    >
      <Box sx={{ animation: `${deal} 900ms ${EASE_OUT} backwards` }}>
        <Box
          ref={cardRef}
          sx={{
            position: "relative",
            aspectRatio: "304 / 440",
            clipPath: SHAPE,
            bgcolor: "gold.main",
            color: "gold.contrastText",
            transition: `transform .35s ${EASE_OUT}`,
            containerType: "inline-size",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              inset: "3px",
              clipPath: SHAPE,
              backgroundImage: "var(--gold-foil)",
            }}
          />
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              inset: 0,
              backgroundImage: SHEEN,
              mixBlendMode: "soft-light",
            }}
          />
          <Box
            aria-hidden="true"
            sx={{
              position: "absolute",
              insetBlock: 0,
              left: 0,
              width: "45%",
              backgroundImage:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent)",
              transform: "translateX(-130%) skewX(-18deg)",
              animation: `${shine} 1.3s ease-in-out 700ms`,
            }}
          />

          <Box
            component="dl"
            sx={{
              position: "relative",
              m: 0,
              height: "100%",
              px: "9%",
              pt: "13%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Box sx={{ display: "flex", width: "100%", gap: 1 }}>
              <Box
                sx={{
                  width: "38%",
                  display: "flex",
                  flexDirection: "column-reverse",
                  justifyContent: "flex-end",
                }}
              >
                <Typography
                  component="dt"
                  sx={{
                    fontSize: "0.8125rem",
                    fontWeight: 700,
                    lineHeight: 1.2,
                  }}
                >
                  {rating.label}
                </Typography>
                <Typography
                  component="dd"
                  sx={{
                    m: 0,
                    fontSize: "24cqw",
                    fontWeight: 900,
                    fontStretch: "64%",
                    lineHeight: 0.85,
                    // Room for the tail of a decimal comma.
                    pb: "4cqw",
                  }}
                >
                  {rating.value}
                </Typography>
              </Box>
              <SecureAvatar
                userId={userId}
                filename={avatarFilename}
                fallbackText={initials}
                sx={{
                  width: "50cqw",
                  height: "50cqw",
                  fontSize: "17cqw",
                  fontWeight: 850,
                  bgcolor: "pitch.dark",
                  color: "gold.main",
                }}
              />
            </Box>

            <Typography
              variant="h2"
              component="h2"
              sx={{
                mt: "5%",
                width: "100%",
                textAlign: "center",
                fontSize: name.length > 18 ? "8cqw" : "10cqw",
                fontWeight: 900,
                fontStretch: "110%",
                lineHeight: 1.05,
                overflowWrap: "anywhere",
              }}
            >
              {name}
            </Typography>
            <Typography
              sx={{
                fontSize: "0.875rem",
                fontWeight: 600,
                textAlign: "center",
                overflowWrap: "anywhere",
              }}
            >
              @{username}
              {position && ` · ${position}`}
            </Typography>

            <Box
              sx={{
                mt: "6%",
                width: "100%",
                display: "grid",
                gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))`,
                textAlign: "center",
              }}
            >
              {stats.map((stat, index) => (
                <Box
                  key={stat.key}
                  sx={{
                    display: "flex",
                    flexDirection: "column-reverse",
                    animation: rise(500 + index * 90),
                  }}
                >
                  <Typography
                    component="dt"
                    sx={{ fontSize: "0.8125rem", fontWeight: 600 }}
                  >
                    {stat.label}
                  </Typography>
                  <Typography
                    component="dd"
                    sx={{
                      m: 0,
                      fontSize: "13cqw",
                      fontWeight: 900,
                      fontStretch: "66%",
                      lineHeight: 0.95,
                    }}
                  >
                    {stat.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
