import { Box, Button, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import { useTranslation } from "react-i18next";
import Section from "../../../../shared/components/layout/Section";
import StatStrip from "../../../../shared/components/layout/StatStrip";
import AttendanceRow from "../../../peladas/components/attendance/AttendanceRow";
import MatchScoreHero from "../../../peladas/components/MatchScoreHero";
import SessionSummarySection from "../../../peladas/components/SessionSummarySection";
import TeamPanel from "../../../peladas/components/teams/TeamPanel";
import TeamPlayerRow from "../../../peladas/components/teams/TeamPlayerRow";
import {
  CASH,
  CONFIRMED,
  LINEUPS,
  LIVE_MATCH,
  PLAYER_STATS,
  STANDINGS,
  TEAMS,
} from "./samples";

const noop = () => undefined;

export function LiveMatchView() {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        bgcolor: "background.default",
        color: "text.primary",
        borderRadius: "20px",
        p: { xs: 1.5, sm: 2 },
      }}
    >
      <MatchScoreHero
        titleAs="p"
        match={LIVE_MATCH}
        homeTeamName={TEAMS[0].name}
        awayTeamName={TEAMS[1].name}
        isAdmin
        isPeladaClosed={false}
        totalMatches={8}
        standings={[]}
        clockLabel="07:42"
        running
        onToggleHistory={noop}
        onToggleRun={noop}
        onOpenResetConfirm={noop}
        onEndMatch={noop}
        updating={false}
        finished={false}
        isEditing={false}
        onToggleEdit={noop}
        isMirrored={false}
        onToggleMirror={noop}
      />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0,1fr))",
          gap: 1.5,
          mt: 1.5,
        }}
      >
        {(["home", "away"] as const).map((side, index) => (
          <Button key={side} variant="contained" color={side} size="large">
            {t("peladas.matches.goal", { team: TEAMS[index].name })}
          </Button>
        ))}
      </Box>
    </Box>
  );
}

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

export function TeamsView() {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0,1fr)",
          sm: "repeat(2, minmax(0,1fr))",
        },
        gap: 2,
      }}
    >
      {LINEUPS.map(({ team, average, players }) => (
        <TeamPanel
          key={team.id}
          team={team}
          average={average}
          playerCount={players.length}
          playersPerTeam={players.length}
        >
          {players.map(({ player, score }) => (
            <TeamPlayerRow
              key={player.id}
              player={player}
              score={score}
              isSelf={false}
              owesFee={false}
              isAdmin={false}
              onOpenMenu={noop}
              onDragStart={noop}
            />
          ))}
        </TeamPanel>
      ))}
    </Box>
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
