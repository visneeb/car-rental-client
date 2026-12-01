"use client";

import { TextField } from "@mui/material";
import type { ComponentProps } from "react";

export function Field({
  label,
  name,
  error,
  type,
  autoComplete,
  required,
  defaultValue,
  multiline,
  minRows,
  ...htmlInput
}: ComponentProps<"input"> & {
  label: string;
  name: string;
  error?: string;
  multiline?: boolean;
  minRows?: number;
}) {
  return (
    <TextField
      label={label}
      name={name}
      type={type}
      autoComplete={autoComplete}
      required={required}
      defaultValue={defaultValue}
      multiline={multiline}
      minRows={minRows}
      error={!!error}
      helperText={error}
      size="small"
      fullWidth
      slotProps={{
        htmlInput,
        // Date inputs always show a placeholder, so the label must stay above them.
        ...(type === "date" && { inputLabel: { shrink: true } }),
      }}
    />
  );
}
