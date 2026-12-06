"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// true in the browser, false during server render: the saved theme is only known client-side.
const noop = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

/* Switches between light and dark mode; next-themes saves the choice in localStorage. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isClient = useIsClient();

  // Keep the button's space before the theme is known, so nothing shifts or mismatches on hydration.
  if (!isClient) return <div className="size-9 shrink-0" />;

  const next = resolvedTheme === "dark" ? "light" : "dark";
  const label = `Switch to ${next} mode`;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={label}
          onClick={() => setTheme(next)}
          className="shrink-0 rounded-full"
        >
          {resolvedTheme === "dark" ? (
            <Sun aria-hidden />
          ) : (
            <Moon aria-hidden />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
