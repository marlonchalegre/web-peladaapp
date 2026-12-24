import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import PitchPanel from "../../../../shared/components/layout/PitchPanel";
import { formatCurrency } from "./utils";

interface SummaryCardsProps {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  currency?: string;
}

/** The balance is the answer people come for; the rest explains it. */
export default function SummaryCards({
  totalBalance,
  totalIncome,
  totalExpense,
  currency = "BRL",
}: SummaryCardsProps) {
  const { t, i18n } = useTranslation();
  const language = i18n?.language || "pt-BR";
  const items = [
    { key: "income", value: totalIncome },
    { key: "expense", value: totalExpense },
  ];

  return (
    <PitchPanel>
      <Box data-testid="summary-balance">
        <Typography sx={{ color: "hero.textMuted" }}>
          {t("organizations.management.finance.summary.balance")}
        </Typography>
        <Typography
          data-testid="summary-balance-value"
          data-amount={totalBalance}
          sx={{
            fontSize: { xs: "2.5rem", md: "3.25rem" },
            lineHeight: 1.05,
            fontWeight: 800,
            fontStretch: "75%",
          }}
        >
          {formatCurrency(totalBalance, language, currency)}
        </Typography>
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 4, mt: 2 }}>
        {items.map((item) => (
          <Box key={item.key} data-testid={`summary-${item.key}`}>
            <Typography variant="body2" sx={{ color: "hero.textMuted" }}>
              {t(`organizations.management.finance.summary.${item.key}`)}
            </Typography>
            <Typography
              data-testid={`summary-${item.key}-value`}
              data-amount={item.value}
              sx={{
                fontSize: "1.375rem",
                fontWeight: 700,
                fontStretch: "75%",
              }}
            >
              {formatCurrency(item.value, language, currency)}
            </Typography>
          </Box>
        ))}
      </Box>
    </PitchPanel>
  );
}
