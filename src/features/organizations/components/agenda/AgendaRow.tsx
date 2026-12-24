import { useState } from "react";
import {
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type {
  Pelada,
  PeladaHistoryEntry,
} from "../../../../shared/api/endpoints";
import DateBlock from "../../../../shared/components/DateBlock";
import { getPeladaPath, getPeladaTone } from "../../../../shared/utils/pelada";
import { isClosed, isOverdue } from "../../utils/agenda";

interface AgendaRowProps {
  pelada: Pelada;
  history?: PeladaHistoryEntry;
  /** Only admins get it. */
  onDelete?: (pelada: Pelada) => void;
}

export default function AgendaRow({
  pelada,
  history,
  onDelete,
}: AgendaRowProps) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const locale = t("common.locale_code", "pt-BR");
  const date = pelada.scheduled_at ? new Date(pelada.scheduled_at) : null;
  const closed = isClosed(pelada);
  const overdue = isOverdue(pelada);

  const when = date
    ? `${date.toLocaleDateString(locale, { weekday: "long" })}, ${date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}`
    : t("common.date.tbd", "A definir");

  const facts: string[] = [];
  if (closed) {
    if (history?.players_count)
      facts.push(
        t("organizations.agenda.players", "{{count}} jogadores", {
          count: history.players_count,
        }),
      );
    if (history?.matches_count)
      facts.push(
        t("organizations.agenda.matches", "{{count}} partidas", {
          count: history.matches_count,
        }),
      );
  } else {
    const confirmed = pelada.confirmed_count ?? 0;
    facts.push(
      pelada.max_players
        ? t(
            "organizations.agenda.confirmed_of",
            "{{count}} de {{max}} na lista",
            { count: confirmed, max: pelada.max_players },
          )
        : t("organizations.agenda.confirmed", "{{count}} na lista", {
            count: confirmed,
          }),
    );
  }

  const user = history?.user;
  const personal: string[] = [];
  if (closed && user) {
    if (user.team_position === 1)
      personal.push(t("organizations.agenda.you_champion", "título"));
    if (user.is_mvp) personal.push("MVP");
    if (user.goals)
      personal.push(
        t("organizations.agenda.your_goals", "{{count}} gols", {
          count: user.goals,
        }),
      );
    if (user.assists)
      personal.push(
        t("organizations.agenda.your_assists", "{{count}} assistências", {
          count: user.assists,
        }),
      );
  }

  return (
    <Box
      component="li"
      sx={{
        display: "flex",
        alignItems: "center",
        "& + &": { borderTop: "1px solid", borderColor: "divider" },
      }}
    >
      <Box
        component={RouterLink}
        to={getPeladaPath(pelada)}
        data-testid="pelada-row"
        data-analytics-id="view-pelada-details-link"
        sx={{
          flex: 1,
          minWidth: 0,
          display: "grid",
          gridTemplateColumns: "auto minmax(0, 1fr) auto",
          alignItems: "center",
          columnGap: 1.75,
          rowGap: 0.75,
          minHeight: 76,
          pl: 2,
          pr: onDelete ? 0.5 : 2,
          py: 1.25,
          color: "text.primary",
          textDecoration: "none",
          "&:hover": { bgcolor: "action.hover" },
          "&:focus-visible": { outlineOffset: "-2px" },
        }}
      >
        <DateBlock date={date} />
        <Box sx={{ minWidth: 0, gridColumn: "2", gridRow: "1" }}>
          <Typography
            sx={{
              fontWeight: 700,
              "&::first-letter": { textTransform: "uppercase" },
            }}
          >
            {when}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {facts.join(", ")}
            {closed && history?.champion_team_name && (
              <>
                {facts.length > 0 && ". "}
                {t("organizations.agenda.champion", "Campeão: {{team}}", {
                  team: history.champion_team_name,
                })}
              </>
            )}
          </Typography>
          {personal.length > 0 && (
            <Typography
              variant="body2"
              sx={{ color: "primary.main", fontWeight: 600 }}
            >
              {t("organizations.agenda.you", "Você: {{facts}}", {
                facts: personal.join(", "),
              })}
            </Typography>
          )}
          {overdue && (
            <Typography
              variant="body2"
              sx={{ color: "error.main", fontWeight: 600 }}
            >
              {t(
                "organizations.agenda.overdue",
                "Já passou da data e segue aberta",
              )}
            </Typography>
          )}
        </Box>
        {!closed && (
          <Chip
            size="small"
            color={getPeladaTone(pelada.status)}
            label={t(`pelada.status.${pelada.status}`, pelada.status || "")}
            sx={{
              gridColumn: { xs: "2", sm: "3" },
              gridRow: { xs: "2", sm: "1" },
              justifySelf: "start",
            }}
          />
        )}
      </Box>
      {onDelete && (
        <>
          <IconButton
            aria-label={t("organizations.agenda.options", "Opções da pelada")}
            aria-haspopup="menu"
            aria-expanded={Boolean(anchor)}
            data-testid={`pelada-menu-${pelada.id}`}
            onClick={(event) => setAnchor(event.currentTarget)}
            sx={{ mr: 0.5, flexShrink: 0 }}
          >
            <MoreVertIcon />
          </IconButton>
          <Menu
            anchorEl={anchor}
            open={Boolean(anchor)}
            onClose={() => setAnchor(null)}
          >
            <MenuItem
              data-testid={`delete-pelada-${pelada.id}`}
              data-analytics-id="delete-pelada-btn"
              onClick={() => {
                setAnchor(null);
                onDelete(pelada);
              }}
              sx={{ color: "error.main" }}
            >
              {t("organizations.peladas.aria.delete", "Excluir pelada")}
            </MenuItem>
          </Menu>
        </>
      )}
    </Box>
  );
}
