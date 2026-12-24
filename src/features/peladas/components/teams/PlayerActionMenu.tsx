import { Divider, ListSubheader, Menu, MenuItem } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { Team } from "../../../../shared/api/endpoints";
import type { PlayerWithUser } from "./types";

export interface MenuTarget {
  anchor: HTMLElement;
  player: PlayerWithUser;
  teamId: string | null;
}

interface PlayerActionMenuProps {
  target: MenuTarget | null;
  teams: Team[];
  fixedGoalkeepers: boolean;
  /** Null when this player pays monthly and owes nothing per game. */
  feePaid: boolean | null;
  onClose: () => void;
  onMoveToTeam: (playerId: string, teamId: string) => void;
  onSendToBench: (playerId: string) => void;
  onMoveToFixedGk: (playerId: string, side: "home" | "away") => void;
  onMarkPaid: (playerId: string) => void;
  onReversePayment: (playerId: string) => void;
  onRemove: (player: PlayerWithUser) => void;
}

/** Everything an admin can do with one player on the teams screen. */
export default function PlayerActionMenu({
  target,
  teams,
  fixedGoalkeepers,
  feePaid,
  onClose,
  onMoveToTeam,
  onSendToBench,
  onMoveToFixedGk,
  onMarkPaid,
  onReversePayment,
  onRemove,
}: PlayerActionMenuProps) {
  const { t } = useTranslation();
  if (!target) return null;
  const { player, teamId, anchor } = target;
  const run = (action: () => void) => () => {
    action();
    onClose();
  };
  const item = { minHeight: 48 };

  return (
    <Menu anchorEl={anchor} open onClose={onClose}>
      <ListSubheader sx={{ lineHeight: "40px", fontWeight: 700 }}>
        {player.user?.name}
      </ListSubheader>
      {teams
        .filter((team) => team.id !== teamId)
        .map((team) => (
          <MenuItem
            key={team.id}
            sx={item}
            onClick={run(() => onMoveToTeam(player.id, team.id))}
          >
            {t("peladas.teams.menu.move_to", {
              name: team.name,
              defaultValue: "Mover para {{name}}",
            })}
          </MenuItem>
        ))}
      {teamId && (
        <MenuItem sx={item} onClick={run(() => onSendToBench(player.id))}>
          {t("peladas.teams.menu.send_to_bench", "Enviar para o banco")}
        </MenuItem>
      )}
      {fixedGoalkeepers && [
        <MenuItem
          key="home"
          sx={item}
          data-testid="move-to-home-gk-item"
          onClick={run(() => onMoveToFixedGk(player.id, "home"))}
        >
          {t("peladas.teams.menu.move_to_home_gk")}
        </MenuItem>,
        <MenuItem
          key="away"
          sx={item}
          data-testid="move-to-away-gk-item"
          onClick={run(() => onMoveToFixedGk(player.id, "away"))}
        >
          {t("peladas.teams.menu.move_to_away_gk")}
        </MenuItem>,
      ]}
      {feePaid !== null && <Divider />}
      {feePaid === false && (
        <MenuItem
          sx={item}
          data-testid="menu-mark-paid"
          onClick={run(() => onMarkPaid(player.id))}
        >
          {t("peladas.teams.menu.mark_paid", "Marcar diária como paga")}
        </MenuItem>
      )}
      {feePaid && (
        <MenuItem
          sx={item}
          data-testid="menu-reverse-payment"
          onClick={run(() => onReversePayment(player.id))}
        >
          {t("peladas.teams.menu.reverse_payment", "Estornar diária paga")}
        </MenuItem>
      )}
      <Divider />
      <MenuItem
        sx={{ ...item, color: "error.main" }}
        data-testid="menu-remove-player-item"
        onClick={run(() => onRemove(player))}
      >
        {t("peladas.teams.menu.remove_from_pelada", "Remover da pelada")}
      </MenuItem>
    </Menu>
  );
}
