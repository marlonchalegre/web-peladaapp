import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import { useTranslation } from "react-i18next";
import type { PlayerResult } from "../../../../shared/api/types";

interface FullRankingTableProps {
  mvp: PlayerResult[];
}

export default function FullRankingTable({ mvp }: FullRankingTableProps) {
  const { t } = useTranslation();

  return (
    <Grid size={{ xs: 12 }}>
      <Typography
        variant="h5"
        sx={{
          fontWeight: "bold",
          mb: 2,
          mt: 2,
        }}
      >
        {t("peladas.voting.results.full_ranking")}
      </Typography>
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ borderRadius: "16px" }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: "grey.50" }}>
              <TableCell width={60} sx={{ fontWeight: "bold" }}>
                {t("peladas.voting.results.ranking.position")}
              </TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>
                {t("peladas.voting.results.ranking.player")}
              </TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>
                {t("peladas.voting.results.ranking.player_position")}
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>
                {t("peladas.voting.results.ranking.rating")}
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>
                {t("peladas.voting.results.ranking.goals")}
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold" }}>
                {t("peladas.voting.results.ranking.assists")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {mvp.map((p, i) => {
              const positionKey = p.position
                ? `common.positions.${p.position.toLowerCase()}`
                : "common.positions.unknown";

              return (
                <TableRow key={p.player_id} hover>
                  <TableCell sx={{ fontWeight: "bold" }}>{i + 1}º</TableCell>
                  <TableCell sx={{ fontWeight: "bold" }}>{p.name}</TableCell>
                  <TableCell>
                    <Chip
                      label={t(positionKey)}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: "0.7rem" }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    {p.average_stars != null ? (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 0.5,
                        }}
                      >
                        <Typography
                          color="primary"
                          sx={{
                            fontWeight: "bold",
                          }}
                        >
                          {p.average_stars.toFixed(1)}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            color: "text.secondary",
                          }}
                        >
                          ★
                        </Typography>
                      </Box>
                    ) : (
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          fontStyle: "italic",
                        }}
                      >
                        {t("peladas.voting.results.awaiting_min_evaluations")}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="center">{p.goals}</TableCell>
                  <TableCell align="center">{p.assists}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Grid>
  );
}
