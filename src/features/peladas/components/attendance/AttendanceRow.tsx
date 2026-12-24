import { useState } from "react";
import {
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import CheckIcon from "@mui/icons-material/Check";
import { useTranslation } from "react-i18next";
import type { AttendanceStatus } from "../../../../shared/api/endpoints";
import { SecureAvatar } from "../../../../shared/components/SecureAvatar";
import type { PlayerWithUser } from "../../hooks/useAttendance";
import {
  formatMemberType,
  getPlayerAvatarProps,
  getPlayerPosition,
  getPositionLabel,
  isMensalista,
} from "../../utils/playerUtils";

export type AttendanceListKey = AttendanceStatus;

interface AttendanceRowProps {
  player: PlayerWithUser;
  list: AttendanceListKey;
  order: number;
  isSelf: boolean;
  isAdmin: boolean;
  isPaid: boolean;
  disabled: boolean;
  onMove: (status: AttendanceStatus) => void;
  onMarkPaid: () => void;
  onReversePayment: () => void;
}

/** One player on the list. Admins get the likely move as a button, the rest in a menu. */
export default function AttendanceRow({
  player,
  list,
  order,
  isSelf,
  isAdmin,
  isPaid,
  disabled,
  onMove,
  onMarkPaid,
  onReversePayment,
}: AttendanceRowProps) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const name = player.user?.name || t("common.positions.player");
  const details = [
    getPositionLabel(getPlayerPosition(player), t),
    formatMemberType(player.member_type, t).toLowerCase(),
  ]
    .filter(Boolean)
    .join(", ");
  const paysPerGame = !isMensalista(player.member_type);
  const showPayment =
    isAdmin &&
    paysPerGame &&
    (isPaid || list === "confirmed" || list === "waitlist");

  const moves = (
    [
      {
        status: "confirmed",
        testId: "attendance-card-confirm",
        label: t("peladas.attendance.move.confirm", "Confirmar"),
      },
      {
        status: "waitlist",
        testId: "attendance-card-waitlist",
        label: t("peladas.attendance.move.waitlist", "Mover para a espera"),
      },
      {
        status: "declined",
        testId: "attendance-card-decline",
        label: t("peladas.attendance.move.decline", "Marcar que não vai"),
      },
    ] as const
  ).filter((move) => move.status !== list);
  const [primary, ...others] =
    list === "confirmed" ? [undefined, ...moves] : moves;

  const move = (status: AttendanceStatus) => {
    setAnchor(null);
    onMove(status);
  };

  return (
    <Box
      component="li"
      data-testid={`attendance-card-${player.user?.username ?? player.id}`}
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        columnGap: 1.5,
        rowGap: 0.5,
        px: { xs: 1.5, sm: 2 },
        py: 1,
        minHeight: 64,
        borderTop: "1px solid",
        borderColor: "divider",
        "&:first-of-type": { borderTop: 0 },
        bgcolor: isSelf ? "action.selected" : "transparent",
      }}
    >
      <Typography
        component="span"
        aria-hidden="true"
        sx={{
          width: 22,
          textAlign: "right",
          color: "text.secondary",
          fontWeight: 700,
          fontStretch: "75%",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {order}
      </Typography>
      <SecureAvatar
        {...getPlayerAvatarProps(player)}
        sx={{ width: 40, height: 40, fontSize: "0.875rem" }}
      />
      <Box sx={{ flex: "1 1 100px", minWidth: 0 }}>
        <Typography
          component="span"
          data-testid="attendance-card-name"
          sx={{
            display: "block",
            fontWeight: 600,
            lineHeight: 1.3,
            overflowWrap: "anywhere",
          }}
        >
          {name}
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {isSelf && (
            <Box component="strong" sx={{ color: "text.primary" }}>
              {t("peladas.attendance.you_label", "Você")},{" "}
            </Box>
          )}
          {details}
        </Typography>
      </Box>
      {isAdmin && (
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 0.5, ml: "auto" }}
        >
          {showPayment &&
            (isPaid ? (
              <Button
                color="success"
                disabled={disabled}
                onClick={onReversePayment}
                startIcon={<CheckIcon data-testid="paid-icon" />}
                aria-label={t("peladas.attendance.pay.undo", {
                  name,
                  defaultValue: "Diária paga por {{name}}. Desfazer pagamento",
                })}
                data-testid="reverse-payment-button"
                sx={{ px: 1.25 }}
              >
                {t("peladas.attendance.paid", "Pago")}
              </Button>
            ) : (
              <Button
                variant="outlined"
                disabled={disabled}
                onClick={onMarkPaid}
                aria-label={t("peladas.attendance.pay.mark", {
                  name,
                  defaultValue: "Marcar diária de {{name}} como paga",
                })}
                data-testid="mark-as-paid-button"
                sx={{ px: 1.25 }}
              >
                {t("peladas.attendance.pay.short", "Marcar pago")}
              </Button>
            ))}
          {primary && (
            <Button
              variant="contained"
              disabled={disabled}
              onClick={() => move(primary.status)}
              data-testid={primary.testId}
              sx={{ px: 1.75 }}
            >
              {primary.label}
            </Button>
          )}
          <IconButton
            disabled={disabled}
            onClick={(event) => setAnchor(event.currentTarget)}
            aria-haspopup="menu"
            aria-expanded={Boolean(anchor)}
            aria-label={t("peladas.attendance.move.more", {
              name,
              defaultValue: "Mais ações para {{name}}",
            })}
            data-testid="attendance-card-menu"
            sx={{ mr: -1 }}
          >
            <MoreVertIcon />
          </IconButton>
          <Menu
            anchorEl={anchor}
            open={Boolean(anchor)}
            onClose={() => setAnchor(null)}
          >
            {others.map(
              (option) =>
                option && (
                  <MenuItem
                    key={option.status}
                    onClick={() => move(option.status)}
                    data-testid={option.testId}
                    sx={{ minHeight: 48 }}
                  >
                    {option.label}
                  </MenuItem>
                ),
            )}
          </Menu>
        </Box>
      )}
    </Box>
  );
}
