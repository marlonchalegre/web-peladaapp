import { Alert, Box, Stack, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useTranslation } from "react-i18next";
import type {
  DrawTacticalTeam,
  SwapImpact,
  SwapPreview,
  TeamBalance,
} from "../../../shared/api/endpoints";
import { formatDecimal } from "../utils/formatNumber";

const trends = {
  up: { color: "info.main", symbol: "↑" },
  down: { color: "decline", symbol: "↓" },
  flat: { color: "text.secondary", symbol: "≈" },
};

function teamWarning(team: SwapImpact, original?: TeamBalance) {
  const { after, changes, weaknesses, weakest_both } = team;
  if (team.extreme_attack) return "extreme";
  if (team.overcorrection) {
    return weakest_both &&
      changes.attack === "down" &&
      changes.defending === "down"
      ? "warning"
      : "multiple";
  }
  if (
    original &&
    weakest_both &&
    after.attack < original.attack &&
    after.defending < original.defending &&
    (changes.attack === "down" || changes.defending === "down")
  )
    return "cumulative";
  return weaknesses.length ? "attention" : null;
}

export default function SwapImpactReport({
  preview,
  initialTeams,
}: {
  preview: SwapPreview;
  initialTeams?: DrawTacticalTeam[];
}) {
  const { t } = useTranslation();
  const improved = preview.overall === "improved";
  return (
    <>
      {preview.overall === "neutral" ? (
        <Typography variant="body2" color="text.secondary">
          {t("peladas.dialog.swap.neutral")}
        </Typography>
      ) : (
        <Alert
          severity={improved ? "info" : "warning"}
          icon={improved ? <CheckCircleIcon /> : undefined}
        >
          {t(`peladas.dialog.swap.${preview.overall}`)}
        </Alert>
      )}
      {preview.teams.map((team) => {
        const original = initialTeams?.find(
          (row) => row.team_id === team.team_id,
        )?.balance;
        const warning = teamWarning(team, original);
        return (
          <Stack key={team.team_id} spacing={0.75}>
            <Box
              component="table"
              aria-label={team.name}
              sx={{
                width: 1,
                borderCollapse: "collapse",
                fontVariantNumeric: "tabular-nums",
                typography: "body2",
                textAlign: "right",
                "& th, & td": { py: 0.5, px: 0.25 },
                "& th": { textAlign: "right" },
                "& th:first-of-type": { textAlign: "left" },
                "& thead": {
                  bgcolor: "action.hover",
                  color: "text.secondary",
                  typography: "caption",
                },
                "& thead th:first-of-type": {
                  typography: "subtitle2",
                  fontWeight: 700,
                  color: "text.primary",
                },
                "& tbody th": { fontWeight: 400 },
                "& tbody tr + tr": { borderTop: 1, borderColor: "divider" },
              }}
            >
              <thead>
                <tr>
                  <th scope="col">{team.name}</th>
                  <th scope="col">{t("peladas.dialog.swap.before")}</th>
                  <th scope="col">{t("peladas.dialog.swap.after")}</th>
                  <th scope="col">{t("peladas.dialog.swap.delta")}</th>
                </tr>
              </thead>
              <tbody>
                {(["attack", "defending", "velocity", "grade"] as const).map(
                  (key) => {
                    const digits = key === "attack" ? 3 : 2;
                    const before = team.before[key];
                    const after = team.after[key];
                    const change = team.changes[key];
                    const { color, symbol } = trends[change];
                    const delta = formatDecimal(
                      Math.abs(after - before),
                      digits,
                    );
                    return (
                      <tr key={key}>
                        <th scope="row">{t(`peladas.dialog.swap.${key}`)}</th>
                        <Box component="td" sx={{ color: "text.secondary" }}>
                          {formatDecimal(before, digits)}
                        </Box>
                        <Box component="td" sx={{ fontWeight: 700 }}>
                          {formatDecimal(after, digits)}
                        </Box>
                        <Box
                          component="td"
                          aria-label={t(`peladas.dialog.swap.${change}`, {
                            delta,
                          })}
                          sx={{ color, fontWeight: 700, whiteSpace: "nowrap" }}
                        >
                          {symbol} {delta}
                        </Box>
                      </tr>
                    );
                  },
                )}
              </tbody>
            </Box>
            {warning && (
              <Alert severity={warning === "attention" ? "warning" : "error"}>
                {t(`peladas.dialog.swap.${warning}`, {
                  metrics: team.weaknesses
                    .map((key) => t(`peladas.dialog.swap.${key}`))
                    .join(", "),
                })}
              </Alert>
            )}
          </Stack>
        );
      })}
      <Typography variant="caption" color="text.secondary">
        {t("peladas.dialog.swap.hint")}
      </Typography>
    </>
  );
}
