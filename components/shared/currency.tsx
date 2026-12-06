"use client";

import { useId } from "react";
import { Label } from "@/components/ui/label";
import { convert } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { NO_ESTIMATE, useCurrency } from "@/providers/currency-context";

const names = new Intl.DisplayNames("en", { type: "currency" });

/** "≈ THB 1,234.00" in the visitor's currency; nothing if it is the price's own or unknown. */
export function Estimate({
  amount,
  currency,
  className,
}: {
  amount: number | string;
  currency: string;
  className?: string;
}) {
  const chosen = useCurrency();
  if (!chosen?.rates || chosen.currency === currency) return null;
  const value = convert(
    Number(amount),
    currency,
    chosen.currency,
    chosen.rates.rates,
  );
  if (value === null) return null;
  return (
    <span
      className={cn(
        "block text-sm font-normal text-muted-foreground tabular-nums",
        className,
      )}
    >
      ≈{" "}
      {new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: chosen.currency,
        currencyDisplay: "code",
      }).format(value)}
    </span>
  );
}

export function CurrencyPicker() {
  const chosen = useCurrency();
  const id = useId();
  if (!chosen?.rates) return null;
  const codes = Object.keys(chosen.rates.rates).sort();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-end gap-x-3 gap-y-1 px-4 pt-3 text-sm">
      <Label htmlFor={id}>Show estimates in</Label>
      <select
        id={id}
        value={codes.includes(chosen.currency) ? chosen.currency : NO_ESTIMATE}
        onChange={(e) => chosen.setCurrency(e.target.value)}
        className="h-8 rounded-md border border-input bg-transparent px-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
      >
        <option value={NO_ESTIMATE} className="bg-background">
          Branch price only
        </option>
        {codes.map((c) => (
          <option key={c} value={c} className="bg-background">
            {c} - {names.of(c)}
          </option>
        ))}
      </select>
      {chosen.currency !== NO_ESTIMATE && (
        <p className="w-full text-right text-xs text-muted-foreground">
          Estimates use rates of {chosen.rates.date}.
        </p>
      )}
    </div>
  );
}
