"use client";

import { Button } from "@mui/material";

export function SubmitButton({
  pending,
  children,
}: {
  pending: boolean;
  children: string;
}) {
  return (
    <Button
      type="submit"
      variant="contained"
      size="large"
      loading={pending}
      disableElevation
      sx={{ mt: 1, borderRadius: 999 }}
    >
      {children}
    </Button>
  );
}
