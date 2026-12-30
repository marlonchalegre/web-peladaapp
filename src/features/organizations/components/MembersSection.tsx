import { useState, useMemo } from "react";
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  TablePagination,
  TextField,
  Typography,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { useTranslation } from "react-i18next";
import { type User, type Player } from "../../../shared/api/endpoints";
import { SecureAvatar } from "../../../shared/components/SecureAvatar";
import ChoiceBar, {
  type Choice,
} from "../../../shared/components/layout/ChoiceBar";
import EmptyState from "../../../shared/components/layout/EmptyState";
import Section from "../../../shared/components/layout/Section";
import { normalizeMemberType } from "../../../shared/utils/memberType";

const MEMBER_TYPES = ["convidado", "diarista", "mensalista"] as const;
const TEMPORARY_TYPES = ["mensalista_temporario", "diarista_temporario"];
const MEMBER_TYPE_FILTERS = [
  "all",
  "mensalista",
  "diarista",
  "convidado",
] as const;

type MemberTypeFilter = (typeof MEMBER_TYPE_FILTERS)[number];

interface MembersSectionProps {
  players: Player[];
  usersMap: Map<string, User>;
  onAddClick: () => void;
  onInviteClick: () => void;
  onRemovePlayer: (playerId: string) => void;
  onUpdatePlayer: (playerId: string, payload: Partial<Player>) => void;
  actionLoading: boolean;
  page: number;
  rowsPerPage: number;
  onPageChange: (newPage: number) => void;
  onRowsPerPageChange: (newRowsPerPage: number) => void;
  isAdmin?: boolean;
}

export default function MembersSection({
  players,
  usersMap,
  onAddClick,
  onInviteClick,
  onRemovePlayer,
  onUpdatePlayer,
  actionLoading,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  isAdmin = true,
}: MembersSectionProps) {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [memberTypeFilter, setMemberTypeFilter] =
    useState<MemberTypeFilter>("all");

  const memberCounts = useMemo(() => {
    const counts: Record<MemberTypeFilter, number> = {
      all: players.length,
      mensalista: 0,
      diarista: 0,
      convidado: 0,
    };
    for (const player of players) {
      counts[normalizeMemberType(player.member_type)] += 1;
    }
    return counts;
  }, [players]);

  const filterOptions = useMemo<Choice<MemberTypeFilter>[]>(
    () =>
      MEMBER_TYPE_FILTERS.map((key) => ({
        key,
        label: t(`organizations.management.members.filters.${key}`, {
          count: memberCounts[key],
        }),
        testId: `members-filter-${key}`,
      })),
    [t, memberCounts],
  );

  const filteredPlayers = useMemo(() => {
    if (memberTypeFilter === "all" && !searchTerm) return players;
    const search = searchTerm.toLowerCase();
    return players.filter((player) => {
      if (
        memberTypeFilter !== "all" &&
        normalizeMemberType(player.member_type) !== memberTypeFilter
      ) {
        return false;
      }
      if (!search) return true;
      const user = usersMap.get(player.user_id);
      const name = (user?.name || "").toLowerCase();
      return name.includes(search);
    });
  }, [players, usersMap, searchTerm, memberTypeFilter]);

  const paginatedPlayers = useMemo(() => {
    return filteredPlayers.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage,
    );
  }, [filteredPlayers, page, rowsPerPage]);

  const handleChangePage = (_event: unknown, newPage: number) => {
    onPageChange(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    onRowsPerPageChange(parseInt(event.target.value, 10));
  };

  return (
    <Section
      isPage
      flush
      title={t("organizations.management.sections.members")}
      description={t("organizations.management.members.count", {
        count: players.length,
      })}
      action={
        isAdmin && (
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              onClick={onInviteClick}
              disabled={actionLoading}
              data-testid="members-invite-button"
            >
              {t("organizations.management.members.invite")}
            </Button>
            <Button
              variant="contained"
              onClick={onAddClick}
              disabled={actionLoading}
              startIcon={<PersonAddIcon />}
              data-testid="members-add-button"
            >
              {t("organizations.management.members.add")}
            </Button>
          </Box>
        )
      }
    >
      <Box
        sx={{
          p: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder={t("common.fields.player_name")}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            onPageChange(0);
          }}
          slotProps={{
            htmlInput: { "aria-label": t("common.fields.player_name") },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
        <ChoiceBar
          label={t("organizations.management.members.filter_label")}
          options={filterOptions}
          value={memberTypeFilter}
          onChange={(next) => {
            if (next === memberTypeFilter) return;
            setMemberTypeFilter(next);
            if (page !== 0) onPageChange(0);
          }}
        />
      </Box>
      {paginatedPlayers.length === 0 ? (
        <EmptyState title={t("organizations.management.members.empty")} />
      ) : (
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
          {paginatedPlayers.map((player) => {
            const user = usersMap.get(player.user_id);
            const name =
              user?.name || player.user_name || `User #${player.user_id}`;
            const position = t(
              user?.position
                ? `common.positions.${user.position.toLowerCase()}`
                : "common.positions.unknown",
            );
            const memberType = player.member_type || "convidado";
            const isTemporary = TEMPORARY_TYPES.includes(memberType);

            return (
              <Box
                component="li"
                key={player.id}
                data-testid="player-item"
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "40px minmax(0, 1fr) 44px",
                    sm: "40px minmax(0, 1fr) 190px 44px",
                  },
                  columnGap: 1.5,
                  alignItems: "center",
                  px: 2,
                  py: 1.25,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                }}
              >
                <SecureAvatar
                  userId={user?.id ?? player.user_id}
                  filename={
                    user?.avatar_filename ?? player.user_avatar_filename ?? null
                  }
                  fallbackText={name.charAt(0)}
                  sx={{ width: 40, height: 40 }}
                />
                <Box
                  sx={{ minWidth: 0 }}
                  data-testid={`player-info-${player.id}`}
                >
                  <Typography noWrap sx={{ fontWeight: 600 }}>
                    {name}
                  </Typography>
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{ color: "text.secondary" }}
                  >
                    {position}
                    {isAdmin
                      ? user?.username && ` · @${user.username}`
                      : `, ${t(`organizations.management.member_type.${memberType}`).toLowerCase()}`}
                  </Typography>
                </Box>
                {isAdmin && (
                  <Select
                    size="small"
                    value={memberType}
                    onChange={(e) =>
                      onUpdatePlayer(player.id, {
                        member_type: e.target.value as Player["member_type"],
                      })
                    }
                    disabled={actionLoading || isTemporary}
                    data-testid={`member-type-select-${player.id}`}
                    slotProps={{
                      input: {
                        "aria-label": t(
                          "organizations.management.members.type_of",
                          { name },
                        ),
                      },
                    }}
                    sx={{
                      gridColumn: { xs: "2", sm: "auto" },
                      gridRow: { xs: "2", sm: "auto" },
                      mt: { xs: 0.75, sm: 0 },
                      maxWidth: { xs: 200, sm: "none" },
                      fontSize: "0.9375rem",
                    }}
                  >
                    {MEMBER_TYPES.map((type) => (
                      <MenuItem key={type} value={type}>
                        {t(`organizations.management.member_type.${type}`)}
                      </MenuItem>
                    ))}
                    {isTemporary && (
                      <MenuItem value={memberType} disabled>
                        {t(
                          `organizations.management.member_type.${memberType}`,
                        )}
                      </MenuItem>
                    )}
                  </Select>
                )}
                {isAdmin && (
                  <IconButton
                    onClick={() => onRemovePlayer(player.id)}
                    disabled={actionLoading}
                    aria-label={t("organizations.management.members.remove", {
                      name,
                    })}
                    sx={{
                      gridColumn: { xs: "3", sm: "4" },
                      gridRow: "1",
                      color: "text.secondary",
                      "&:hover": { color: "error.main" },
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                )}
              </Box>
            );
          })}
        </Box>
      )}
      {filteredPlayers.length > 0 && (
        <TablePagination
          component="div"
          count={filteredPlayers.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25]}
        />
      )}
    </Section>
  );
}
