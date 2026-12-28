import type { DragEvent } from "react";
import {
  Box,
  Button,
  Chip,
  FormControlLabel,
  IconButton,
  Radio,
  RadioGroup,
  Switch,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import RemoveIcon from "@mui/icons-material/Remove";
import { useTranslation } from "react-i18next";
import type { DrawAlgorithm } from "../../../../shared/api/endpoints";
import type { PlayerWithUser } from "./types";
import { getDrawMethods } from "./drawMethods";

interface CounterProps {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  testId: string;
  onChange: (value: number) => void;
}

function Counter({
  label,
  value,
  min,
  max,
  disabled,
  testId,
  onChange,
}: CounterProps) {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Typography>{label}</Typography>
      <Box sx={{ display: "flex", alignItems: "center", mr: -1 }}>
        <IconButton
          disabled={disabled || value <= min}
          onClick={() => onChange(value - 1)}
          aria-label={t("peladas.teams.decrease", {
            label,
            defaultValue: "Diminuir {{label}}",
          })}
          data-testid={`${testId}-decrement`}
        >
          <RemoveIcon />
        </IconButton>
        <Typography
          component="span"
          data-testid={`${testId}-value`}
          sx={{
            minWidth: 28,
            textAlign: "center",
            fontWeight: 800,
            fontStretch: "75%",
            fontSize: "1.375rem",
          }}
        >
          {value}
        </Typography>
        <IconButton
          disabled={disabled || value >= max}
          onClick={() => onChange(value + 1)}
          aria-label={t("peladas.teams.increase", {
            label,
            defaultValue: "Aumentar {{label}}",
          })}
          data-testid={`${testId}-increment`}
        >
          <AddIcon />
        </IconButton>
      </Box>
    </Box>
  );
}

interface FixedGkSlotProps {
  side: "home" | "away";
  player: PlayerWithUser | null;
  onDrop: (event: DragEvent<HTMLElement>, side: "home" | "away") => void;
  onRemove: (side: "home" | "away") => void;
}

function FixedGkSlot({ side, player, onDrop, onRemove }: FixedGkSlotProps) {
  const { t } = useTranslation();
  const label = t(
    side === "home"
      ? "peladas.teams.home_goalkeeper"
      : "peladas.teams.away_goalkeeper",
  );
  return (
    <Box
      data-testid={`gk-slot-${side}`}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onDrop(event, side);
      }}
      sx={{
        display: "flex",
        alignItems: "center",
        minHeight: 56,
        pl: 1.5,
        borderRadius: "14px",
        border: "1px solid",
        borderColor: "divider",
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0, py: 0.75 }}>
        <Typography sx={{ fontSize: "0.8125rem", color: "text.secondary" }}>
          {label}
        </Typography>
        <Typography
          sx={{
            fontWeight: 600,
            lineHeight: 1.3,
            color: player ? "text.primary" : "text.secondary",
          }}
        >
          {player?.user?.name ??
            t("peladas.teams.gk_empty", "Escolha pelas setas do jogador")}
        </Typography>
      </Box>
      {player && (
        <IconButton
          onClick={() => onRemove(side)}
          aria-label={t("peladas.teams.gk_remove", {
            name: player.user?.name,
            defaultValue: "Tirar {{name}} do gol",
          })}
        >
          <CloseIcon />
        </IconButton>
      )}
    </Box>
  );
}

export interface DrawSettingsProps {
  algorithm: DrawAlgorithm;
  onAlgorithmChange: (algorithm: DrawAlgorithm) => void;
  favorDrought: boolean;
  onFavorDroughtChange: (value: boolean) => void;
  useHistory: boolean;
  onUseHistoryChange: (value: boolean) => void;
  numTeams: number;
  playersPerTeam: number;
  onNumTeamsChange: (value: number) => void;
  onPlayersPerTeamChange: (value: number) => void;
  fixedGoalkeepers: boolean;
  onFixedGoalkeepersChange: (enabled: boolean) => void;
  homeGk: PlayerWithUser | null;
  awayGk: PlayerWithUser | null;
  onDropFixedGk: (event: DragEvent<HTMLElement>, side: "home" | "away") => void;
  onRemoveFixedGk: (side: "home" | "away") => void;
  hasTeams: boolean;
  processing: boolean;
  onDraw: () => void;
  onOpenArrivalOrder: () => void;
  onOpenCaptainDraft: () => void;
}

/** How the confirmed players are split, and the button that does it. */
export default function DrawSettings({
  algorithm,
  onAlgorithmChange,
  favorDrought,
  onFavorDroughtChange,
  useHistory,
  onUseHistoryChange,
  numTeams,
  playersPerTeam,
  onNumTeamsChange,
  onPlayersPerTeamChange,
  fixedGoalkeepers,
  onFixedGoalkeepersChange,
  homeGk,
  awayGk,
  onDropFixedGk,
  onRemoveFixedGk,
  hasTeams,
  processing,
  onDraw,
  onOpenArrivalOrder,
  onOpenCaptainDraft,
}: DrawSettingsProps) {
  const { t } = useTranslation();
  const switchRow = {
    m: 0,
    minHeight: 44,
    justifyContent: "space-between",
    width: 1,
  };

  return (
    <Box sx={{ display: "grid", gap: 1.5 }}>
      <RadioGroup
        value={algorithm}
        onChange={(event) =>
          onAlgorithmChange(event.target.value as DrawAlgorithm)
        }
        aria-label={t("peladas.teams.how_to_draw", "Como sortear")}
      >
        {getDrawMethods(t).map((method) => (
          <Box key={method.id} data-testid={`algo-${method.id}`}>
            <FormControlLabel
              value={method.id}
              control={<Radio />}
              label={
                <>
                  {method.name}
                  {method.id === "balanced" && (
                    <Chip
                      component="span"
                      label={t("peladas.detail.draw.algorithm.balanced.tag")}
                      color="primary"
                      size="small"
                      sx={{ ml: 1, height: 20, fontWeight: 700 }}
                    />
                  )}
                </>
              }
              sx={{
                minHeight: 44,
                width: 1,
                mr: 0,
                "& .MuiFormControlLabel-label": {
                  fontWeight: algorithm === method.id ? 700 : 400,
                },
              }}
            />
            {algorithm === method.id && (
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", pl: "31px", mt: -0.5, mb: 1 }}
              >
                {method.description}
              </Typography>
            )}
          </Box>
        ))}
      </RadioGroup>

      {algorithm === "balanced" && (
        <FormControlLabel
          labelPlacement="start"
          sx={switchRow}
          control={
            <Switch
              checked={favorDrought}
              onChange={(event) => onFavorDroughtChange(event.target.checked)}
            />
          }
          label={t("peladas.teams.favor_drought")}
        />
      )}

      {algorithm !== "classic" && (
        <FormControlLabel
          labelPlacement="start"
          sx={switchRow}
          control={
            <Switch
              checked={useHistory}
              onChange={(event) => onUseHistoryChange(event.target.checked)}
            />
          }
          label={t(
            "peladas.teams.avoid_repeats",
            "Evitar times parecidos com os últimos",
          )}
        />
      )}

      <Box sx={{ borderTop: "1px solid", borderColor: "divider", pt: 1 }}>
        <Counter
          label={t("peladas.teams.teams_label", "Times")}
          value={numTeams}
          min={2}
          max={8}
          disabled={processing}
          testId="num-teams"
          onChange={onNumTeamsChange}
        />
        <Counter
          label={t("peladas.teams.players_per_team", "Jogadores por time")}
          value={playersPerTeam}
          min={1}
          max={11}
          disabled={processing}
          testId="players-per-team"
          onChange={onPlayersPerTeamChange}
        />
        <FormControlLabel
          labelPlacement="start"
          sx={switchRow}
          control={
            <Switch
              checked={fixedGoalkeepers}
              disabled={processing}
              onChange={(event) =>
                onFixedGoalkeepersChange(event.target.checked)
              }
            />
          }
          label={t("peladas.teams.fixed_goalkeepers", "Goleiros fixos")}
        />
        {fixedGoalkeepers && (
          <Box sx={{ display: "grid", gap: 1, mt: 0.5 }}>
            <Typography
              variant="body2"
              data-testid="fixed-goalkeepers-title"
              sx={{ color: "text.secondary" }}
            >
              {t(
                "peladas.teams.fixed_gk_hint",
                "Ficam no gol a pelada toda e não entram no sorteio.",
              )}
            </Typography>
            <FixedGkSlot
              side="home"
              player={homeGk}
              onDrop={onDropFixedGk}
              onRemove={onRemoveFixedGk}
            />
            <FixedGkSlot
              side="away"
              player={awayGk}
              onDrop={onDropFixedGk}
              onRemove={onRemoveFixedGk}
            />
          </Box>
        )}
      </Box>

      <Button
        fullWidth
        size="large"
        variant={hasTeams ? "outlined" : "contained"}
        disabled={processing}
        onClick={onDraw}
        data-testid="draw-again-button"
      >
        {hasTeams
          ? t("peladas.teams.draw_again", "Sortear de novo")
          : t("peladas.teams.draw_teams", "Sortear times")}
      </Button>
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
        <Button
          disabled={processing}
          onClick={onOpenArrivalOrder}
          data-testid="open-arrival-order-button"
          sx={{ px: 0.5 }}
        >
          {t("peladas.teams.arrival_order_btn", "Ordem de chegada")}
        </Button>
        <Button
          disabled={processing}
          onClick={onOpenCaptainDraft}
          data-testid="open-captain-draft-button"
          sx={{ px: 0.5 }}
        >
          {t("peladas.teams.captain_draft_btn", "Capitães escolhem")}
        </Button>
      </Box>
    </Box>
  );
}
