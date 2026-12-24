import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import type { Organization } from "../../../../shared/api/endpoints";
import CreatePeladaForm, {
  type CreatePeladaPayload,
} from "../CreatePeladaForm";

interface CreatePeladaDialogProps {
  open: boolean;
  org: Organization;
  defaultDate: Date | null;
  onClose: () => void;
  onCreate: (payload: CreatePeladaPayload) => Promise<void>;
}

export default function CreatePeladaDialog({
  open,
  org,
  defaultDate,
  onClose,
  onCreate,
}: CreatePeladaDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="create-pelada-title"
    >
      <DialogTitle
        id="create-pelada-title"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {t("organizations.detail.new_pelada", "Nova pelada")}
        <IconButton
          onClick={onClose}
          aria-label={t("common.actions.close", "Fechar")}
          sx={{ mr: -1, my: -1 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <CreatePeladaForm
          organizationId={org.id}
          defaultMaxPlayers={org.default_max_players}
          defaultLocation={org.default_location}
          defaultDate={defaultDate}
          onCreate={onCreate}
        />
      </DialogContent>
    </Dialog>
  );
}
