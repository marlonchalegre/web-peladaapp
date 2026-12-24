import { Alert, Snackbar, type AlertColor } from "@mui/material";

interface ToastProps {
  /** The message to show; `null` keeps the toast closed. */
  message: string | null;
  onClose: () => void;
  severity?: AlertColor;
}

/** Short feedback after an action, shown at the top so it never covers the action bar. */
export default function Toast({
  message,
  onClose,
  severity = "success",
}: ToastProps) {
  return (
    <Snackbar
      open={Boolean(message)}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
    >
      <Alert onClose={onClose} severity={severity} variant="filled">
        {message}
      </Alert>
    </Snackbar>
  );
}
