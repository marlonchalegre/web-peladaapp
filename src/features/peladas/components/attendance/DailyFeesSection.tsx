import { Button, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import Section from "../../../../shared/components/layout/Section";
import StatStrip from "../../../../shared/components/layout/StatStrip";
import type { DailyFeesSummary } from "../../utils/playerUtils";
import { openWhatsAppShare } from "../../utils/exportUtils";
import { formatCurrency } from "../../../organizations/components/finance/utils";

interface DailyFeesSectionProps {
  summary: DailyFeesSummary;
  orgName: string;
  currency?: string;
}

/** What this game's daily fees brought in and what is still open. Admins only. */
export default function DailyFeesSection({
  summary,
  orgName,
  currency,
}: DailyFeesSectionProps) {
  const { t } = useTranslation();
  const money = (value: number) =>
    formatCurrency(value, t("common.locale_code", "pt-BR"), currency);
  const { paidDiariasAmount, openDiariasAmount, openDiariasCount } = summary;

  return (
    <Section
      flush
      title={t("peladas.attendance.fees.title", "Diárias desta pelada")}
    >
      <StatStrip
        columns={2}
        items={[
          {
            key: "paid",
            label: t("peladas.attendance.fees.paid", "Recebido"),
            value: money(paidDiariasAmount),
            testId: "daily-fees-paid-amount",
          },
          {
            key: "open",
            label: t("peladas.attendance.fees.open", "Em aberto"),
            value: money(openDiariasAmount),
            testId: "daily-fees-open-amount",
          },
        ]}
      />
      {openDiariasCount > 0 ? (
        <Button
          variant="outlined"
          sx={{ m: 1.5, mt: 1, width: "calc(100% - 24px)" }}
          onClick={() =>
            openWhatsAppShare(
              t("peladas.attendance.fees.message", {
                org: orgName,
                amount: money(openDiariasAmount),
                defaultValue:
                  "Cobrança das diárias da pelada do {{org}}: {{amount}} em aberto.",
              }),
            )
          }
        >
          {t("peladas.attendance.fees.charge", {
            count: openDiariasCount,
            defaultValue: "Cobrar {{count}} no WhatsApp",
          })}
        </Button>
      ) : (
        <Typography
          variant="body2"
          sx={{ color: "text.secondary", p: 1.5, pt: 0 }}
        >
          {t("peladas.attendance.fees.none_open", "Nenhuma diária em aberto.")}
        </Typography>
      )}
    </Section>
  );
}
