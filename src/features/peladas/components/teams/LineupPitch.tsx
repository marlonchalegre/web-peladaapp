import { Box } from "@mui/material";
import { PitchGround } from "../../../../shared/components/layout/PitchPanel";
import { SecureAvatar } from "../../../../shared/components/SecureAvatar";
import { pop } from "../../../../shared/utils/motion";
import {
  getPlayerAvatarProps,
  getPlayerPositionCode,
} from "../../utils/playerUtils";
import type { PlayerWithUser } from "./types";

/** Keeper on the left, strikers on the right; unknown positions play midfield. */
const LINES = ["G", "Z", "M", "A"] as const;
const LINE_X = { G: 10, Z: 35, M: 62, A: 87 } as const;
/** Without a keeper the three lines spread over the whole pitch. */
const OPEN_LINE_X = { G: 10, Z: 14, M: 50, A: 86 } as const;
const TOKEN_ROOM = 50;

interface Spot {
  player: PlayerWithUser;
  isKeeper: boolean;
  x: number;
  y: number;
}

function placePlayers(players: PlayerWithUser[]): {
  spots: Spot[];
  height: number;
} {
  const lines = LINES.map((code) => ({
    code,
    members: players.filter((player) => {
      const own = getPlayerPositionCode(player);
      return own === code || (own === "?" && code === "M");
    }),
  }));
  const lineX = lines[0].members.length ? LINE_X : OPEN_LINE_X;
  const longest = Math.max(1, ...lines.map(({ members }) => members.length));
  return {
    height: Math.max(168, longest * TOKEN_ROOM + 24),
    spots: lines.flatMap(({ code, members }) =>
      members.map((player, index) => ({
        player,
        isKeeper: code === "G",
        // A full line zigzags instead of standing like a queue.
        x: lineX[code] + (members.length > 2 && index % 2 ? -7 : 0),
        y: ((index + 0.5) / members.length) * 100,
      })),
    ),
  };
}

interface LineupPitchProps {
  players: PlayerWithUser[];
}

/**
 * The team standing on its pitch. A picture of the list next to it, so it is
 * hidden from readers; the names are CSS content for the same reason.
 */
export default function LineupPitch({ players }: LineupPitchProps) {
  const { spots, height } = placePlayers(players);

  return (
    <Box
      aria-hidden="true"
      data-testid="lineup-pitch"
      sx={{ position: "relative", height, bgcolor: "hero.bg" }}
    >
      <PitchGround />
      <Box sx={{ position: "absolute", inset: "10px 6px" }}>
        {spots.map(({ player, isKeeper, x, y }, index) => (
          <Box
            key={player.id}
            data-flight-id={player.id}
            data-name={player.user?.name?.split(" ")[0] ?? ""}
            style={{ left: `${x}%`, top: `${y}%` }}
            sx={{
              position: "absolute",
              zIndex: 2,
              width: 76,
              height: 46,
              ml: "-38px",
              mt: "-23px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              "&::after": {
                content: "attr(data-name)",
                mt: "3px",
                maxWidth: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontSize: "0.75rem",
                lineHeight: 1,
                fontWeight: 700,
                color: "hero.text",
                textShadow: "0 1px 3px rgba(7, 19, 13, 0.8)",
              },
            }}
          >
            <SecureAvatar
              {...getPlayerAvatarProps(player)}
              sx={{
                width: 31,
                height: 31,
                fontSize: "0.75rem",
                fontWeight: 800,
                bgcolor: isKeeper ? "gold.main" : "hero.text",
                color: isKeeper ? "gold.contrastText" : "hero.bg",
                border: "2px solid",
                borderColor: isKeeper ? "gold.main" : "hero.text",
                animation: pop(index * 45),
              }}
            />
          </Box>
        ))}
      </Box>
    </Box>
  );
}
