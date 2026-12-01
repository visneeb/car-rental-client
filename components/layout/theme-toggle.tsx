"use client";

import { Box, IconButton, Tooltip } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();

  if (!mode) return <Box sx={{ width: 40, height: 40, flexShrink: 0 }} />;

  const current = mode === "system" ? systemMode : mode;
  const next = current === "dark" ? "light" : "dark";
  const label = `Switch to ${next} mode`;

  return (
    <Tooltip title={label}>
      <IconButton
        aria-label={label}
        color="inherit"
        onClick={() => setMode(next)}
        sx={{ flexShrink: 0 }}
      >
        {current === "dark" ? (
          <Sun size={20} aria-hidden />
        ) : (
          <Moon size={20} aria-hidden />
        )}
      </IconButton>
    </Tooltip>
  );
}
