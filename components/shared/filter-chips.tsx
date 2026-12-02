"use client";

import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterChipsProps {
  options: FilterOption[];
  value: string[];
  onChange: (value: string[]) => void;
  className?: string;
}

// Multi-select chip filter with an "All" chip that clears the selection.
export function FilterChips({
  options,
  value,
  onChange,
  className,
}: FilterChipsProps) {
  const toggle = (v: string) =>
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  return (
    <div role="group" className={`flex flex-wrap gap-2 ${className ?? ""}`}>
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

// Inline chips on sm on mobile a "Filters" button opens them in a bottom sheet.
export function ResponsiveFilterChips({
  title = "Filters",
  ...props
}: FilterChipsProps & { title?: string }) {
  const count = props.value.length;
  return (
    <>
      <FilterChips
        {...props}
        className={`hidden sm:flex ${props.className ?? ""}`}
      />
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" className="sm:hidden">
            <SlidersHorizontal /> {title}
            {count > 0 && ` (${count})`}
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="max-h-[80vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
          </SheetHeader>
          <FilterChips {...props} className="px-4" />
          <SheetFooter>
            <SheetClose asChild>
              <Button>Done</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
