import { Box, Switch, TableCell, type SwitchProps } from "@mui/material";

interface AdminSwitchCellProps {
  /** Column name; on phones it is printed beside the switch. */
  label: string;
  /** Who or what the switch changes, for screen readers. */
  subject: string;
  checked: boolean;
  disabled: boolean;
  color?: SwitchProps["color"];
  onChange: () => void;
}

export default function AdminSwitchCell({
  label,
  subject,
  checked,
  disabled,
  color = "primary",
  onChange,
}: AdminSwitchCellProps) {
  return (
    <TableCell align="center" sx={{ gridColumn: "1 / -1" }}>
      <Box
        component="label"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: { xs: "space-between", sm: "center" },
          minHeight: 44,
          cursor: disabled ? "default" : "pointer",
        }}
      >
        <Box
          component="span"
          sx={{ display: { sm: "none" }, fontSize: "0.9375rem" }}
        >
          {label}
        </Box>
        <Switch
          checked={checked}
          disabled={disabled}
          color={color}
          onChange={onChange}
          slotProps={{ input: { "aria-label": `${label}: ${subject}` } }}
        />
      </Box>
    </TableCell>
  );
}
