import { IconButton, TableCell, TableRow, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useTranslation } from "react-i18next";
import { type Pelada } from "../../../shared/api/endpoints";
import AdminList from "./AdminList";
import { formatAdminDate } from "../utils/formatAdminDate";

export interface PeladasTabProps {
  peladas: Pelada[];
  peladasLoading: boolean;
  peladaPage: number;
  peladaTotalPages: number;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onOpenDeletePelada: (pelada: Pelada) => void;
}

export function PeladasTab({
  peladas,
  peladasLoading,
  peladaPage,
  peladaTotalPages,
  onPageChange,
  onRefresh,
  onOpenDeletePelada,
}: PeladasTabProps) {
  const { t } = useTranslation();

  return (
    <AdminList
      title={t("admin.sections.peladas.title")}
      loading={peladasLoading}
      isEmpty={peladas.length === 0}
      emptyText={t("admin.table.no_peladas_found")}
      onRefresh={onRefresh}
      page={peladaPage}
      totalPages={peladaTotalPages}
      onPageChange={onPageChange}
      columns={[
        { key: "organization", label: t("admin.table.organization") },
        { key: "date", label: t("admin.table.scheduled_at") },
        { key: "status", label: t("admin.table.status") },
        { key: "actions", label: t("admin.table.actions"), align: "right" },
      ]}
    >
      {peladas.map((pelada) => (
        <TableRow key={pelada.id}>
          <TableCell>
            <Typography sx={{ fontWeight: 600, overflowWrap: "anywhere" }}>
              {pelada.organization_name || t("common.unknown")}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", overflowWrap: "anywhere" }}
            >
              {pelada.id}
            </Typography>
          </TableCell>
          <TableCell sx={{ gridColumn: 1 }}>
            {formatAdminDate(pelada.scheduled_at, t("common.locale_code"))}
          </TableCell>
          <TableCell sx={{ gridColumn: 1, color: "text.secondary" }}>
            {t(`pelada.status.${pelada.status}`, pelada.status || "")}
          </TableCell>
          <TableCell
            align="right"
            sx={{ gridColumn: 2, gridRow: "1 / span 3" }}
          >
            <IconButton
              color="error"
              onClick={() => onOpenDeletePelada(pelada)}
              title={t("admin.actions.delete_pelada")}
              aria-label={t("admin.actions.delete_pelada")}
              data-testid={`delete-pelada-btn-${pelada.id}`}
              sx={{ mr: -1.25 }}
            >
              <DeleteIcon />
            </IconButton>
          </TableCell>
        </TableRow>
      ))}
    </AdminList>
  );
}
