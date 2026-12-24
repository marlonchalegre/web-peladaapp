import { Box } from "@mui/material";

export interface Choice<T extends string> {
  key: T;
  label: string;
  testId?: string;
}

interface ChoiceBarProps<T extends string> {
  label: string;
  options: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** One of a few views of the same content. Scrolls sideways on phones. */
export default function ChoiceBar<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceBarProps<T>) {
  return (
    <Box
      role="group"
      aria-label={label}
      sx={{
        display: "flex",
        gap: 1,
        overflowX: "auto",
        scrollbarWidth: "none",
        "&::-webkit-scrollbar": { display: "none" },
        mx: { xs: -2, md: 0 },
        px: { xs: 2, md: 0 },
        py: 0.5,
      }}
    >
      {options.map((option) => {
        const active = option.key === value;
        return (
          <Box
            key={option.key}
            component="button"
            type="button"
            aria-pressed={active}
            data-testid={option.testId}
            onClick={() => onChange(option.key)}
            sx={{
              flexShrink: 0,
              minHeight: 44,
              px: 2,
              borderRadius: "999px",
              border: 0,
              boxShadow: active ? "none" : "var(--shadow-subtle)",
              transition:
                "background-color .2s ease, color .2s ease, transform .25s cubic-bezier(0.34, 1.56, 0.64, 1)",
              "&:active": { transform: "scale(0.94)" },
              bgcolor: active ? "text.primary" : "background.paper",
              color: active ? "background.paper" : "text.primary",
              fontFamily: "inherit",
              fontSize: "0.9375rem",
              fontWeight: 600,
              cursor: "pointer",
              "&:hover": { bgcolor: active ? "text.primary" : "action.hover" },
            }}
          >
            {option.label}
          </Box>
        );
      })}
    </Box>
  );
}
