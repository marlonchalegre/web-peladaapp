import { Box, Chip, Pagination, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { Pelada } from "../../../shared/api/endpoints";
import DateBlock from "../../../shared/components/DateBlock";
import EmptyState from "../../../shared/components/layout/EmptyState";
import Section from "../../../shared/components/layout/Section";
import { getPeladaPath, getPeladaTone } from "../../../shared/utils/pelada";

interface PeladasListProps {
  peladas: Pelada[];
  page: number;
  totalPages: number;
  onPageChange: (event: React.ChangeEvent<unknown>, value: number) => void;
}

export default function PeladasList({
  peladas,
  page,
  totalPages,
  onPageChange,
}: PeladasListProps) {
  const { t } = useTranslation();
  const locale = t("common.locale_code", "pt-BR");

  return (
    <Section
      title={t("home.sections.peladas.title", "Minhas peladas")}
      flush
      data-testid="peladas-list"
    >
      {peladas.length === 0 ? (
        <EmptyState
          title={t("home.sections.peladas.empty", "Nenhuma pelada ainda")}
          description={t(
            "home.sections.peladas.empty_desc",
            "Quando seu grupo marcar um jogo, ele aparece aqui.",
          )}
        />
      ) : (
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
          {peladas.map((pelada) => {
            const date = pelada.scheduled_at
              ? new Date(pelada.scheduled_at)
              : null;
            const answer =
              pelada.status === "attendance"
                ? pelada.user_attendance_status
                : null;
            const time = date?.toLocaleTimeString(locale, {
              hour: "2-digit",
              minute: "2-digit",
            });
            return (
              <Box
                component="li"
                key={pelada.id}
                data-testid={`pelada-row-${pelada.id}`}
                sx={{
                  "& + &": { borderTop: "1px solid", borderColor: "divider" },
                }}
              >
                <Box
                  component={RouterLink}
                  to={getPeladaPath(pelada)}
                  data-testid={`pelada-link-${pelada.id}`}
                  data-analytics-id="view-pelada-details-link"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.75,
                    minHeight: 76,
                    px: 2,
                    py: 1.25,
                    color: "text.primary",
                    textDecoration: "none",
                    "&:hover": { bgcolor: "action.hover" },
                    "&:focus-visible": { outlineOffset: "-2px" },
                  }}
                >
                  <DateBlock date={date} />
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      columnGap: 1.75,
                      rowGap: 0.75,
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <Box sx={{ flex: "1 1 144px", minWidth: 0 }}>
                      <Typography noWrap sx={{ fontWeight: 700 }}>
                        {pelada.organization_name ||
                          t("common.pelada", "Pelada")}
                      </Typography>
                      <Typography
                        noWrap
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        {date
                          ? `${date.toLocaleDateString(locale, { weekday: "long" })}, ${time}`
                          : t("common.date.tbd", "A definir")}
                        {answer &&
                          answer !== "pending" &&
                          `. ${t(`home.answer.${answer}`)}`}
                      </Typography>
                    </Box>
                    <Chip
                      size="small"
                      color={getPeladaTone(pelada.status)}
                      label={t(
                        `pelada.status.${pelada.status}`,
                        pelada.status || "",
                      )}
                    />
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      {totalPages > 1 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            p: 1.5,
            borderTop: "1px solid",
            borderColor: "divider",
          }}
        >
          <Pagination
            count={totalPages}
            page={page}
            onChange={onPageChange}
            color="primary"
            siblingCount={0}
          />
        </Box>
      )}
    </Section>
  );
}
