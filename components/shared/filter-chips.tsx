"use client";

import { ChevronDown } from "lucide-react";
import { Popover } from "radix-ui";
import { Button } from "@/components/ui/button";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterChipsProps {
  options: FilterOption[];
  value: string[];
  onChange: (value: string[]) => void;
  className?: string;
  /** Accessible name of the chip group. */
  label?: string;
  /** Picking a chip replaces the selection instead of adding to it. */
  single?: boolean;
}

// Chip filter with an "All" chip that clears the selection.
export function FilterChips({
  options,
  value,
  onChange,
  className,
  label,
  single,
}: FilterChipsProps) {
  const toggle = (v: string) => {
    if (value.includes(v)) onChange(value.filter((x) => x !== v));
    else onChange(single ? [v] : [...value, v]);
  };

  return (
    <div
      role="group"
      aria-label={label}
      className={`flex flex-wrap gap-2 ${className ?? ""}`}
    >
      <Button
        size="sm"
        variant={value.length === 0 ? "default" : "outline"}
        aria-pressed={value.length === 0}
        onClick={() => onChange([])}
      >
        All
      </Button>
      {options.map((o) => {
        const active = value.includes(o.value);
        return (
          <Button
            key={o.value}
            size="sm"
            variant={active ? "default" : "outline"}
            aria-pressed={active}
            onClick={() => toggle(o.value)}
          >
            {o.label}
          </Button>
        );
      })}
    </div>
  );
}

// A button showing the filter name and current selection; the chips open in a dropdown.
export function FilterDropdown({
  title,
  ...props
}: FilterChipsProps & { title: string }) {
  const selected = props.options.filter((o) => props.value.includes(o.value));
  const summary =
    selected.length > 1
      ? `${selected.length} selected`
      : (selected[0]?.label ?? "All");
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant="outline">
          <span className="text-muted-foreground">{title}:</span> {summary}
          <ChevronDown aria-hidden />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          collisionPadding={16}
          aria-label={title}
          className="z-50 w-72 max-w-[calc(100vw-2rem)] rounded-md border bg-background p-3 shadow-md"
        >
          <FilterChips {...props} label={title} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
