import { useState } from "react";
import { TextField } from "@mui/material";

interface RatingInputProps {
  value?: number | null;
  label: string;
  onCommit: (value: number) => void;
  "data-testid"?: string;
}

const MIN = 0;
const MAX = 10;

const toDraft = (value?: number | null) =>
  value == null ? "" : String(Math.round(value * 10) / 10);

/** Saves once, when the person leaves the field, instead of on every key. */
export default function RatingInput({
  value,
  label,
  onCommit,
  "data-testid": testId,
}: RatingInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const saved = toDraft(value);

  const commit = () => {
    if (draft === null) return;
    const next = Number.parseFloat(draft);
    if (!Number.isNaN(next) && draft !== saved) {
      onCommit(Math.min(MAX, Math.max(MIN, next)));
    }
    setDraft(null);
  };

  return (
    <TextField
      type="number"
      size="small"
      value={draft ?? saved}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") commit();
      }}
      data-testid={testId}
      sx={{ width: 88 }}
      slotProps={{
        htmlInput: { min: MIN, max: MAX, step: 0.5, "aria-label": label },
      }}
    />
  );
}
