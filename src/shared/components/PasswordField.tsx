import { useState } from "react";
import {
  IconButton,
  InputAdornment,
  TextField,
  type TextFieldProps,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useTranslation } from "react-i18next";

type PasswordFieldProps = Omit<TextFieldProps, "type" | "slotProps"> & {
  inputTestId?: string;
};

/** A password input the person can reveal to check what they typed. */
export default function PasswordField({
  inputTestId,
  ...props
}: PasswordFieldProps) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      fullWidth
      required
      {...props}
      type={visible ? "text" : "password"}
      slotProps={{
        htmlInput: { "data-testid": inputTestId },
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setVisible((current) => !current)}
                edge="end"
                aria-label={
                  visible
                    ? t("common.password.hide")
                    : t("common.password.show")
                }
              >
                {visible ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
