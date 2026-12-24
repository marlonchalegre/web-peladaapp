import { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Chip,
} from "@mui/material";
import dayjs from "dayjs";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import StopIcon from "@mui/icons-material/Stop";
import { useTranslation } from "react-i18next";
import EmptyState from "../../../shared/components/layout/EmptyState";
import Section from "../../../shared/components/layout/Section";
import {
  type Player,
  type MonthlyPlayerSubstitution,
} from "../../../shared/api/endpoints";

interface SubstitutionsSectionProps {
  players: Player[];
  substitutions: MonthlyPlayerSubstitution[];
  onCreateSubstitution: (permId: string, tempId: string, date: string) => void;
  onEndSubstitution: (subId: string, date?: string) => void;
  actionLoading: boolean;
  isAdmin?: boolean;
}

export default function SubstitutionsSection({
  players,
  substitutions,
  onCreateSubstitution,
  onEndSubstitution,
  actionLoading,
  isAdmin = true,
}: SubstitutionsSectionProps) {
  const { t } = useTranslation();
  const todayStr = useMemo(() => dayjs().format("YYYY-MM-DD"), []);
  const lastDayOfPrevMonth = useMemo(
    () => dayjs().subtract(1, "month").endOf("month").format("YYYY-MM-DD"),
    [],
  );

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [permanentPlayerId, setPermanentPlayerId] = useState<string | "">("");
  const [temporaryPlayerId, setTemporaryPlayerId] = useState<string | "">("");
  const [startDate, setStartDate] = useState(todayStr);
  const [endingSub, setEndingSub] = useState<MonthlyPlayerSubstitution | null>(
    null,
  );
  const [endDate, setEndDate] = useState(todayStr);

  const handleOpenEndDialog = (sub: MonthlyPlayerSubstitution) => {
    setEndingSub(sub);
    setEndDate(todayStr);
  };

  const handleConfirmEnd = () => {
    if (endingSub && endDate) {
      onEndSubstitution(endingSub.id, endDate);
      setEndingSub(null);
    }
  };

  const mensalistas = useMemo(
    () => players.filter((p) => p.member_type === "mensalista"),
    [players],
  );

  const potentialSubs = useMemo(
    () =>
      players.filter(
        (p) => p.member_type !== "mensalista" && p.id !== permanentPlayerId,
      ),
    [players, permanentPlayerId],
  );

  const handleCreate = () => {
    if (permanentPlayerId && temporaryPlayerId && startDate) {
      onCreateSubstitution(permanentPlayerId, temporaryPlayerId, startDate);
      setIsAddDialogOpen(false);
      setPermanentPlayerId("");
      setTemporaryPlayerId("");
    }
  };

  const formatDay = (day: string) => dayjs(day).format("DD/MM/YYYY");

  return (
    <Section
      isPage
      flush
      title={t("organizations.management.sections.substitutions")}
      description={t("organizations.management.substitutions.subtitle")}
      action={
        isAdmin && (
          <Button
            variant="contained"
            onClick={() => setIsAddDialogOpen(true)}
            disabled={actionLoading}
            startIcon={<SwapHorizIcon />}
            data-testid="add-substitution-button"
          >
            {t("organizations.management.substitutions.add_button")}
          </Button>
        )
      }
    >
      {substitutions.length === 0 ? (
        <EmptyState title={t("organizations.management.substitutions.empty")} />
      ) : (
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
          {substitutions.map((sub) => (
            <Box
              component="li"
              key={sub.id}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                px: 2,
                py: 1.5,
                minHeight: 72,
                borderBottom: "1px solid",
                borderColor: "divider",
                "&:last-of-type": { borderBottom: 0 },
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  sx={{ fontWeight: 600, overflowWrap: "break-word" }}
                >
                  {t("organizations.management.substitutions.covers", {
                    temporary: sub.temporary_player_name,
                    permanent: sub.permanent_player_name,
                  })}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {sub.end_date
                    ? t("organizations.management.substitutions.range", {
                        start: formatDay(sub.start_date),
                        end: formatDay(sub.end_date),
                      })
                    : t("organizations.management.substitutions.since", {
                        start: formatDay(sub.start_date),
                      })}
                </Typography>
              </Box>
              <Chip
                label={sub.active ? t("common.active") : t("common.ended")}
                color={sub.active ? "success" : "default"}
                size="small"
              />
              {isAdmin && sub.active && (
                <IconButton
                  color="error"
                  onClick={() => handleOpenEndDialog(sub)}
                  disabled={actionLoading}
                  data-testid={`end-sub-btn-${sub.id}`}
                  aria-label={t("organizations.management.substitutions.end")}
                  title={t("organizations.management.substitutions.end")}
                >
                  <StopIcon />
                </IconButton>
              )}
            </Box>
          ))}
        </Box>
      )}

      <Dialog
        open={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>
          {t(
            "organizations.management.substitutions.dialog.title",
            "Substitute Monthly Player",
          )}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>
                {t(
                  "organizations.management.substitutions.fields.permanent_player",
                  "Permanent Player (Mensalista)",
                )}
              </InputLabel>
              <Select
                value={permanentPlayerId}
                onChange={(e) => setPermanentPlayerId(e.target.value as string)}
                label={t(
                  "organizations.management.substitutions.fields.permanent_player",
                )}
                data-testid="permanent-player-select"
              >
                {mensalistas.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.user_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>
                {t(
                  "organizations.management.substitutions.fields.temporary_player",
                  "Temporary Player",
                )}
              </InputLabel>
              <Select
                value={temporaryPlayerId}
                onChange={(e) => setTemporaryPlayerId(e.target.value as string)}
                label={t(
                  "organizations.management.substitutions.fields.temporary_player",
                )}
                data-testid="temporary-player-select"
              >
                {potentialSubs.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.user_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label={t("common.fields.start_date", "Start Date")}
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsAddDialogOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleCreate}
            variant="contained"
            disabled={!permanentPlayerId || !temporaryPlayerId || actionLoading}
          >
            {t("common.confirm")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(endingSub)}
        onClose={() => setEndingSub(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>
          {t(
            "organizations.management.substitutions.dialog.end_title",
            "End Substitution",
          )}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {t(
                "organizations.management.substitutions.dialog.end_desc",
                "Select the end date for this substitution. If the permanent player returned for the current month, you can choose the end of the previous month.",
              )}
            </Typography>

            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Chip
                label={`${t(
                  "organizations.management.substitutions.dialog.end_prev_month",
                  "End of previous month",
                )} (${formatDay(lastDayOfPrevMonth)})`}
                onClick={() => setEndDate(lastDayOfPrevMonth)}
                color={endDate === lastDayOfPrevMonth ? "primary" : "default"}
                variant={endDate === lastDayOfPrevMonth ? "filled" : "outlined"}
                clickable
                size="small"
              />
              <Chip
                label={`${t(
                  "organizations.management.substitutions.dialog.end_today",
                  "Today",
                )} (${formatDay(todayStr)})`}
                onClick={() => setEndDate(todayStr)}
                color={endDate === todayStr ? "primary" : "default"}
                variant={endDate === todayStr ? "filled" : "outlined"}
                clickable
                size="small"
              />
            </Box>

            <TextField
              label={t(
                "organizations.management.substitutions.dialog.end_date",
                "End Date",
              )}
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              fullWidth
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { "data-testid": "end-date-input" },
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEndingSub(null)}>
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleConfirmEnd}
            variant="contained"
            color="error"
            disabled={!endDate || actionLoading}
            data-testid="confirm-end-sub-button"
          >
            {t("common.confirm")}
          </Button>
        </DialogActions>
      </Dialog>
    </Section>
  );
}
