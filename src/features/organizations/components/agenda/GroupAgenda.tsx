import { Box, Button, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import type {
  Pelada,
  PeladaHistoryEntry,
} from "../../../../shared/api/endpoints";
import EmptyState from "../../../../shared/components/layout/EmptyState";
import Section from "../../../../shared/components/layout/Section";
import { isClosed } from "../../utils/agenda";
import AgendaRow from "./AgendaRow";

interface GroupAgendaProps {
  peladas: Pelada[];
  /** Already on the pitch panel above, so not repeated in the list. */
  nextId?: string;
  total: number;
  historyByPelada: Record<string, PeladaHistoryEntry>;
  onDelete?: (pelada: Pelada) => void;
  onLoadMore: () => void;
}

export default function GroupAgenda({
  peladas,
  nextId,
  total,
  historyByPelada,
  onDelete,
  onLoadMore,
}: GroupAgendaProps) {
  const { t } = useTranslation();
  // Admins keep the next one in the list, where its options menu lives.
  const open = peladas.filter(
    (pelada) => !isClosed(pelada) && (onDelete || pelada.id !== nextId),
  );
  const closed = peladas.filter(isClosed);

  const list = (rows: Pelada[]) => (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
      {rows.map((pelada) => (
        <AgendaRow
          key={pelada.id}
          pelada={pelada}
          history={historyByPelada[pelada.id]}
          onDelete={onDelete}
        />
      ))}
    </Box>
  );

  return (
    <>
      {open.length > 0 && (
        <Section
          flush
          title={t("organizations.agenda.open_title", "Em aberto")}
          data-testid="agenda-open"
        >
          {list(open)}
        </Section>
      )}
      <Section
        flush
        title={t("organizations.agenda.closed_title", "Já jogadas")}
        data-testid="agenda-closed"
      >
        {closed.length > 0 ? (
          list(closed)
        ) : (
          <EmptyState
            title={t(
              "organizations.agenda.empty_title",
              "Nenhuma pelada encerrada ainda",
            )}
            description={t(
              "organizations.agenda.empty_desc",
              "Depois do primeiro jogo, placar, campeão e destaques ficam guardados aqui.",
            )}
          />
        )}
        {total > peladas.length && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              pl: 2,
              pr: 1,
              py: 1,
              borderTop: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {t(
                "organizations.agenda.showing",
                "{{shown}} de {{total}} peladas",
                { shown: peladas.length, total },
              )}
            </Typography>
            <Button onClick={onLoadMore} data-testid="load-more-peladas">
              {t("organizations.agenda.load_more", "Ver mais")}
            </Button>
          </Box>
        )}
      </Section>
    </>
  );
}
