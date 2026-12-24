import type { Theme } from "@mui/material";

/**
 * Turns a table into a list of rows on phones: the head is hidden and each row
 * becomes a two-column grid, so nothing scrolls sideways or gets clipped.
 * Cells flow in order; place them with `gridColumn` / `gridRow` when needed.
 */
export const stackedTableSx = (theme: Theme) => ({
  [theme.breakpoints.down("sm")]: {
    "& table": { display: "block", minWidth: 0 },
    "& thead": { display: "none" },
    "& tbody": { display: "block" },
    "& tbody tr": {
      display: "grid",
      gridTemplateColumns: "minmax(0, 1fr) auto",
      columnGap: theme.spacing(2),
      rowGap: theme.spacing(0.75),
      alignItems: "center",
      padding: theme.spacing(1.5, 2),
      borderBottom: `1px solid ${theme.palette.divider}`,
    },
    "& tbody tr:last-of-type": { borderBottom: 0 },
    "& tbody td": { display: "block", padding: 0, border: 0 },
    "& tbody td[colspan]": { gridColumn: "1 / -1" },
  },
});
