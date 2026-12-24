import { Button } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { Pelada } from "../../../../shared/api/endpoints";
import { heroSolid } from "../../../../shared/components/layout/heroButtons";
import PeladaPitchCard from "../../../../shared/components/PeladaPitchCard";
import { getPeladaPath } from "../../../../shared/utils/pelada";

export default function NextPeladaCard({ pelada }: { pelada: Pelada }) {
  const { t } = useTranslation();
  const action = {
    attendance: t("organizations.agenda.action.attendance", "Abrir a lista"),
    open: t("organizations.agenda.action.open", "Montar os times"),
    running: t("home.carousel.actions.running", "Acompanhar partida"),
    voting: t("home.carousel.actions.vote", "Votar nos destaques"),
  }[pelada.status as "attendance" | "open" | "running" | "voting"];
  const title =
    pelada.status === "running"
      ? t("organizations.agenda.now", "Pelada de agora")
      : pelada.status === "voting"
        ? t("organizations.agenda.last", "Última pelada")
        : t("organizations.agenda.next", "Próxima pelada");

  return (
    <PeladaPitchCard
      pelada={pelada}
      title={title}
      status={t(`pelada.status.${pelada.status}`, pelada.status || "")}
      data-testid="next-pelada"
    >
      <Button
        component={RouterLink}
        to={getPeladaPath(pelada)}
        variant="contained"
        size="large"
        data-testid="next-pelada-action"
        sx={{ ...heroSolid, mt: 2.5, width: { xs: 1, sm: "auto" } }}
      >
        {action}
      </Button>
    </PeladaPitchCard>
  );
}
