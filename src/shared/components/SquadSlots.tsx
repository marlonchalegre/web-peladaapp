import { Box } from "@mui/material";
import { pop } from "../utils/motion";

interface SquadSlotsProps {
  taken: number;
  total: number;
}

/** One place per spot on the list: whoever confirmed is already on the pitch. */
export default function SquadSlots({ taken, total }: SquadSlotsProps) {
  return (
    <Box
      aria-hidden="true"
      data-testid="squad-slots"
      sx={{ display: "flex", flexWrap: "wrap", gap: "7px", maxWidth: 420 }}
    >
      {Array.from({ length: Math.max(total, taken) }, (_, index) => {
        const filled = index < taken;
        return (
          <Box
            key={index}
            data-filled={filled || undefined}
            sx={{
              width: 19,
              height: 19,
              borderRadius: "50%",
              bgcolor: "hero.control",
              overflow: "hidden",
            }}
          >
            {filled && (
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  bgcolor: index < total ? "gold.main" : "home.light",
                  animation: pop(180 + index * 38),
                }}
              />
            )}
          </Box>
        );
      })}
    </Box>
  );
}
