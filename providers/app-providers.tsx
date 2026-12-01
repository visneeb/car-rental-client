"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { createTheme, ThemeProvider } from "@mui/material/styles";

// The only place colors are defined: globals.css reads these back as --mui-palette-* variables.
// Orange shades are picked for WCAG AA contrast (4.5:1) with their button text.
const theme = createTheme({
  // "class" (not the default "media") lets the navbar toggle override the OS setting;
  // must match the attribute on <InitColorSchemeScript> in app/layout.tsx.
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: {
          main: "#c2410c",
          light: "#ea580c",
          dark: "#9a3412",
          contrastText: "#ffffff",
        },
        error: { main: "#dc2626" },
      },
    },
    dark: {
      palette: {
        primary: {
          main: "#fb923c",
          light: "#fdba74",
          dark: "#f97316",
          contrastText: "#0a0a0a",
        },
        error: { main: "#f87171" },
        background: { default: "#0a0a0a", paper: "#0a0a0a" },
      },
    },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: "var(--font-geist-sans), sans-serif",
    button: { textTransform: "none" },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    // enableCssLayer puts MUI styles in @layer mui, so Tailwind utilities can still override them.
    <AppRouterCacheProvider options={{ enableCssLayer: true }}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </AppRouterCacheProvider>
  );
}
