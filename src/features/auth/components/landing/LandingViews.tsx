import { Box, Button, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import { useTranslation } from "react-i18next";
import Section from "../../../../shared/components/layout/Section";
import StatStrip from "../../../../shared/components/layout/StatStrip";
import AttendanceRow from "../../../peladas/components/attendance/AttendanceRow";
import SessionSummarySection from "../../../peladas/components/SessionSummarySection";
import { CASH, CONFIRMED, PLAYER_STATS, STANDINGS } from "./samples";

const noop = () => undefined;

export function AttendanceView() {
  return (
    <Section flush>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {CONFIRMED.map((player, index) => (
          <AttendanceRow
            key={player.id}
            player={player}
            list="confirmed"
            order={index + 1}
            isSelf={false}
            isAdmin
            isPaid={player.id === "rafael"}
            disabled={false}
            onMove={noop}
            onMarkPaid={noop}
            onReversePayment={noop}
          />
        ))}
      </Box>
    </Section>
  );
}

export function ResultView() {
  return (
    <SessionSummarySection
      standings={STANDINGS}
      playerStats={PLAYER_STATS}
      onToggleSort={noop}
      showHighlights
    />
  );
}

export function CashView() {
  const { t } = useTranslation();
  const money = (value: number) =>
    value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      maximumFractionDigits: 0,
    });

  return (
    <Section flush>
      <StatStrip
        items={[
          {
            key: "received",
            label: t("welcome.cash.received"),
            value: money(CASH.received),
            tone: "positive",
          },
          {
            key: "pending",
            label: t("welcome.cash.pending"),
            value: money(CASH.pending),
            tone: "negative",
          },
        ]}
      />
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {CASH.rows.map((row) => (
          <Box
            component="li"
            key={row.name}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              minHeight: 64,
              px: 2,
              borderTop: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                {row.name}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {`${t(`common.member_types.${row.type}`)}, ${money(row.amount)}`}
              </Typography>
            </Box>
            <Button
              component="span"
              variant={row.paid ? "text" : "outlined"}
              color={row.paid ? "success" : "primary"}
              startIcon={row.paid ? <CheckIcon /> : undefined}
            >
              {row.paid
                ? t("peladas.attendance.paid")
                : t("peladas.attendance.pay.short")}
            </Button>
          </Box>
        ))}
      </Box>
    </Section>
  );
}
