"use client";

import { Alert } from "@mui/material";

export function FormError({ error }: { error: string | null }) {
  return error ? <Alert severity="error">{error}</Alert> : null;
}
