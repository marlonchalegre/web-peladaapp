import type { FormEvent, ReactNode } from "react";
import {
  Box,
  CircularProgress,
  IconButton,
  InputAdornment,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import { useTranslation } from "react-i18next";
import EmptyState from "../../../shared/components/layout/EmptyState";
import Section from "../../../shared/components/layout/Section";
import { stackedTableSx } from "../../../shared/components/layout/stackedTable";

export interface AdminColumn {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
}

interface AdminListProps {
  title: string;
  columns: AdminColumn[];
  loading: boolean;
  isEmpty: boolean;
  emptyText: string;
  onRefresh: () => void;
  search?: {
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
    onSubmit: (event: FormEvent) => void;
  };
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Table rows; on phones each one becomes a stacked block. */
  children: ReactNode;
}

/** Search, table and pages: the frame shared by every admin list. */
export default function AdminList({
  title,
  columns,
  loading,
  isEmpty,
  emptyText,
  onRefresh,
  search,
  page,
  totalPages,
  onPageChange,
  children,
}: AdminListProps) {
  const { t } = useTranslation();

  return (
    <>
      {search && (
        <Box component="form" onSubmit={search.onSubmit} sx={{ mb: 3 }}>
          <TextField
            fullWidth
            placeholder={search.placeholder}
            value={search.value}
            onChange={(event) => search.onChange(event.target.value)}
            slotProps={{
              htmlInput: {
                "aria-label": search.placeholder,
                enterKeyHint: "search",
              },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>
      )}
      <Section
        flush
        title={title}
        action={
          <IconButton
            onClick={onRefresh}
            disabled={loading}
            aria-label={t("admin.actions.refresh")}
          >
            {loading ? <CircularProgress size={20} /> : <RefreshIcon />}
          </IconButton>
        }
      >
        {isEmpty ? (
          loading ? (
            <Box sx={{ display: "grid", placeItems: "center", py: 6 }}>
              <CircularProgress />
            </Box>
          ) : (
            <EmptyState title={emptyText} />
          )
        ) : (
          <TableContainer sx={stackedTableSx}>
            <Table>
              <TableHead>
                <TableRow>
                  {columns.map((column) => (
                    <TableCell key={column.key} align={column.align}>
                      {column.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>{children}</TableBody>
            </Table>
          </TableContainer>
        )}
      </Section>
      {totalPages > 1 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, next) => onPageChange(next)}
          color="primary"
          shape="rounded"
          sx={{ mt: 3, display: "flex", justifyContent: "center" }}
        />
      )}
    </>
  );
}
