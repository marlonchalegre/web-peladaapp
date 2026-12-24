import {
  Box,
  Button,
  Chip,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import { useTranslation } from "react-i18next";
import type { MonthlyPayment } from "../../../../shared/api/endpoints";
import { stackedTableSx } from "../../../../shared/components/layout/stackedTable";
import { calculateMonthlyFine, formatCurrency } from "./utils";

interface MonthlyPaymentsTableProps {
  monthlyPayments: MonthlyPayment[];
  selectedMonth: number;
  setSelectedMonth: (month: number) => void;
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  isAdmin: boolean;
  mensalistaPrice: number;
  monthlyFineAmount: number;
  monthlyCutOffDay: number;
  currency: string;
  onMarkPayment: (player: MonthlyPayment, paid: boolean) => void;
}

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = [-2, -1, 0, 1].map((offset) => CURRENT_YEAR + offset);

export default function MonthlyPaymentsTable({
  monthlyPayments,
  selectedMonth,
  setSelectedMonth,
  selectedYear,
  setSelectedYear,
  isAdmin,
  mensalistaPrice,
  monthlyFineAmount,
  monthlyCutOffDay,
  currency,
  onMarkPayment,
}: MonthlyPaymentsTableProps) {
  const { t, i18n } = useTranslation();
  const language = i18n?.language || "pt-BR";
  // Whoever still owes comes first: that is what the treasurer is looking for.
  const byPending = [...monthlyPayments].sort(
    (a, b) => Number(a.paid) - Number(b.paid),
  );
  const paidCount = monthlyPayments.filter((payment) => payment.paid).length;

  return (
    <Box data-testid="finance-panel-monthly">
      <Box sx={{ display: "flex", gap: 1.5, mb: 2 }}>
        <TextField
          select
          label={t(
            "organizations.management.finance.monthly_fees.month_select",
          )}
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(Number(e.target.value))}
          size="small"
          sx={{ flex: { xs: 1, sm: "none" }, minWidth: 160 }}
          slotProps={{
            select: {
              SelectDisplayProps: {
                "data-testid": "month-select",
              } as React.HTMLAttributes<HTMLDivElement>,
            },
          }}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <MenuItem
              key={i + 1}
              value={i + 1}
              data-testid={`month-option-${i + 1}`}
            >
              {new Date(0, i).toLocaleString(language, {
                month: "long",
              })}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t("organizations.management.finance.monthly_fees.year_select")}
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          size="small"
          sx={{ minWidth: 100 }}
          slotProps={{
            select: {
              SelectDisplayProps: {
                "data-testid": "year-select",
              } as React.HTMLAttributes<HTMLDivElement>,
            },
          }}
        >
          {YEARS.map((y) => (
            <MenuItem key={y} value={y} data-testid={`year-option-${y}`}>
              {y}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      {monthlyPayments.length > 0 && (
        <Typography sx={{ mb: 1.5, fontWeight: 600 }}>
          {t("organizations.management.finance.monthly_fees.paid_count", {
            paid: paidCount,
            total: monthlyPayments.length,
          })}
        </Typography>
      )}

      <TableContainer component={Paper} variant="outlined" sx={stackedTableSx}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                {t("organizations.management.finance.monthly_fees.player")}
              </TableCell>
              <TableCell align="right">
                {t(
                  "organizations.management.finance.monthly_fees.amount",
                  "Valor",
                )}
              </TableCell>
              <TableCell align="center">
                {t("organizations.management.finance.monthly_fees.status")}
              </TableCell>
              {isAdmin && (
                <TableCell align="right">
                  {t("common.actions.title", "Ações")}
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {monthlyPayments.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={isAdmin ? 4 : 3}
                  align="center"
                  sx={{ py: 4 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {t(
                      "organizations.management.finance.monthly_fees.empty",
                      "Nenhum mensalista encontrado.",
                    )}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              byPending.map((mp) => (
                <TableRow
                  key={mp.player_id}
                  data-testid={`monthly-payment-row-${mp.player_id}`}
                  hover
                >
                  <TableCell>
                    <Typography sx={{ fontWeight: 600 }}>
                      {mp.player_name}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {(() => {
                      const baseAmount = Number(mensalistaPrice || 0);
                      // If already paid, use stored fine_amount.
                      // Otherwise calculate what it would be today.
                      const fine = mp.paid
                        ? mp.fine_status === "reversed"
                          ? 0
                          : Number(mp.fine_amount || 0)
                        : calculateMonthlyFine(
                            selectedYear,
                            selectedMonth,
                            new Date().toISOString().split("T")[0],
                            Number(monthlyFineAmount || 0),
                            Number(monthlyCutOffDay || 5),
                          );

                      const total =
                        mp.paid && mp.amount !== undefined
                          ? mp.fine_status === "reversed"
                            ? Number(mp.amount)
                            : Number(mp.amount) + Number(fine)
                          : Number(baseAmount) + Number(fine);

                      return (
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {formatCurrency(total, language, currency)}
                          </Typography>
                          {Number(fine) > 0 && (
                            <Typography
                              variant="caption"
                              color="error"
                              sx={{ display: "block" }}
                            >
                              + {formatCurrency(fine, language, currency)} (
                              {t(
                                "organizations.management.finance.monthly_fees.fine_label",
                                "multa",
                              )}
                              )
                            </Typography>
                          )}
                        </Box>
                      );
                    })()}
                  </TableCell>
                  <TableCell sx={{ textAlign: { sm: "center" } }}>
                    {mp.paid ? (
                      <Chip
                        icon={<CheckCircleIcon />}
                        label={t(
                          "organizations.management.finance.monthly_fees.paid",
                        )}
                        color="success"
                        size="small"
                        data-testid="status-paid"
                      />
                    ) : (
                      <Chip
                        icon={<ErrorIcon />}
                        label={t(
                          "organizations.management.finance.monthly_fees.pending",
                        )}
                        color="warning"
                        size="small"
                        data-testid="status-pending"
                      />
                    )}
                  </TableCell>
                  {isAdmin && (
                    <TableCell align="right">
                      <Button
                        variant={mp.paid ? "text" : "contained"}
                        size="small"
                        color={mp.paid ? "inherit" : "primary"}
                        onClick={() => onMarkPayment(mp, !mp.paid)}
                        data-testid="mark-payment-button"
                      >
                        {mp.paid
                          ? t(
                              "organizations.management.finance.monthly_fees.reverse",
                            )
                          : t(
                              "organizations.management.finance.monthly_fees.mark_as_paid",
                            )}
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
