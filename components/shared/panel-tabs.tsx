"use client";

import { Tabs } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Tabs whose panels all stay mounted, so unsaved input survives switching. */
export function PanelTabs({
  label,
  tabs,
  listClassName,
  ...props
}: ComponentProps<typeof Tabs.Root> & {
  /** Accessible name of the tab list. */
  label: string;
  tabs: { value: string; label: string; content: ReactNode }[];
  listClassName?: string;
}) {
  return (
    <Tabs.Root {...props}>
      <Tabs.List
        aria-label={label}
        className={cn("flex gap-4 border-b", listClassName)}
      >
        {tabs.map((t) => (
          <Tabs.Trigger
            key={t.value}
            value={t.value}
            className="-mb-px border-b-2 border-transparent px-2 py-2 text-sm font-medium text-muted-foreground data-[state=active]:border-primary data-[state=active]:text-foreground"
          >
            {t.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((t) => (
        <Tabs.Content
          key={t.value}
          value={t.value}
          forceMount
          className="data-[state=inactive]:hidden"
        >
          {t.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
