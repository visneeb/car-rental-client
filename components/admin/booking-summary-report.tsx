"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { LocationTable } from "@/components/admin/location-table";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { FilterChips, FilterDropdown } from "@/components/shared/filter-chips";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BOOKING_STATUS_LABELS } from "@/config/bookings";
import {
  currenciesIn,
  downloadCsv,
  forCurrency,
  summaryToCsv,
} from "@/lib/booking-csv";
import { datePresets } from "@/lib/date-presets";
import { formatAmount, share } from "@/lib/report-format";
import { bookings, errorMessage, type BookingSummary } from "@/lib/api";

// Midnight of a "2026-12-05" date in the viewer's time zone, `addDays` later.
const startOfDay = (date: string, addDays = 0) => {
  if (!date) return undefined;
  const d = new Date(`${date}T00:00`);
  d.setDate(d.getDate() + addDays);
  return d.toISOString();
};

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00Z`));

export function BookingSummaryReport() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [currency, setCurrency] = useState<string[]>([]); // none means all
  const presets = datePresets();
  const preset = presets.find((p) => p.from === from && p.to === to);
  // Custom dates highlight nothing; no dates highlights "All".
  const picked = preset ? [preset.value] : from || to ? ["custom"] : [];
  const pickPreset = ([value]: string[]) => {
    const next = presets.find((p) => p.value === value);
    setFrom(next?.from ?? "");
    setTo(next?.to ?? "");
  };

  return (
    <section aria-labelledby="booking-summary" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="booking-summary"
            className="text-2xl font-semibold tracking-tight"
          >
            Booking summary
          </h2>
          <p className="text-sm text-muted-foreground">
            By pick-up date. Leave the dates empty for all time.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Field
            label="From"
            name="from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => setFrom(e.target.value)}
          />
          <Field
            label="To"
            name="to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
      </div>
      <FilterChips
        label="Period"
        options={presets}
        value={picked}
        onChange={pickPreset}
        single
      />
      {from && to && from > to ? (
        <FormError error="“From” must not be after “To”." />
      ) : (
        // Remounts per period, so a slow reply for the previous one is dropped.
        <Report
          key={`${from}|${to}`}
          from={from}
          to={to}
          currency={currency}
          onCurrencyChange={setCurrency}
        />
      )}
    </section>
  );
}

function Report({
  from,
  to,
  currency,
  onCurrencyChange,
}: {
  from: string;
  to: string;
  currency: string[];
  onCurrencyChange: (currency: string[]) => void;
}) {
  const [summary, setSummary] = useState<BookingSummary>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    bookings
      .summary({ from: startOfDay(from), to: startOfDay(to, 1) })
      .then(setSummary, (err) => setError(errorMessage(err)));
  }, [from, to]);

  if (error) return <FormError error={error} />;
  if (!summary) return <Skeleton className="h-96 w-full rounded-xl" />;

  const code = currency[0];
  const shown = code ? forCurrency(summary, code) : summary;
  // Keeps the picked currency listed even when this period has none of it.
  const codes = [...new Set([...currenciesIn(summary), ...currency])].sort();
  const maxStatus = Math.max(...shown.byStatus.map((r) => r.count));
  const booked = shown.bookedAmounts[0]?.amount ?? 0;

  return (
    <>
      <div className="flex flex-wrap justify-between gap-3">
        <FilterDropdown
          title="Currency"
          options={codes.map((c) => ({ value: c, label: c }))}
          value={currency}
          onChange={onCurrencyChange}
          single
        />
        <Button
          variant="outline"
          onClick={() =>
            downloadCsv(
              `booking-summary_${from || "start"}_${to || "end"}_${code ?? "all"}.csv`,
              summaryToCsv(shown),
            )
          }
        >
          <Download aria-hidden />
          Export CSV
        </Button>
      </div>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="All bookings" value={shown.totalCount} />
        <Stat label="Booked" value={shown.bookedCount} />
        <Stat
          label={code ? `Booked value (${code})` : "Booked value"}
          value={code ? formatAmount(booked) : "–"}
        />
      </dl>
      <p className="text-sm text-muted-foreground">
        “Booked” counts approved, in-progress and completed bookings.
        {!code && " Pick a currency to see values."}
      </p>
      <Card className="overflow-x-auto py-2">
        <table className="w-full text-sm">
          <caption className="sr-only">Bookings by status</caption>
          <thead>
            <tr className="border-b text-muted-foreground">
              <th scope="col" className="px-4 py-2 text-left font-medium">
                Status
              </th>
              <th scope="col" className="px-4 py-2 text-right font-medium">
                Bookings
              </th>
              <th aria-hidden className="hidden w-2/5 sm:table-cell" />
              {code && (
                <th scope="col" className="px-4 py-2 text-right font-medium">
                  Value ({code})
                </th>
              )}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {shown.byStatus.map((row) => (
              <tr key={row.status} className="border-b last:border-0">
                <th scope="row" className="px-4 py-2 text-left font-normal">
                  {BOOKING_STATUS_LABELS[row.status]}
                </th>
                <td className="px-4 py-2 text-right">{row.count}</td>
                <td aria-hidden className="hidden px-4 py-2 sm:table-cell">
                  <div
                    className="h-3 rounded-r bg-primary"
                    style={{ width: share(row.count, maxStatus) }}
                  />
                </td>
                {code && (
                  <td className="px-4 py-2 text-right">
                    {formatAmount(row.amounts[0]?.amount ?? 0)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <LocationTable locations={shown.byLocation} currency={code} />
      <MonthChart
        title="Bookings by pick-up month (all statuses)"
        points={shown.byMonth.map((m) => ({ month: m.month, value: m.count }))}
      />
      {code && (
        <MonthChart
          title={`Booked value by pick-up month (${code})`}
          points={shown.byMonth.map((m) => ({
            month: m.month,
            value: Number(m.amounts[0]?.amount ?? 0),
          }))}
          money
        />
      )}
    </>
  );
}

function MonthChart({
  title,
  points,
  money,
}: {
  title: string;
  points: { month: string; value: number }[];
  money?: boolean;
}) {
  const max = Math.max(0, ...points.map((p) => p.value));

  return (
    <Card className="gap-4 px-4 py-4">
      <h3 className="font-medium">{title}</h3>
      {points.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No bookings in this period.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <ol className="flex min-w-full items-end gap-0.5 border-b tabular-nums">
            {points.map((m) => (
              <li
                key={m.month}
                className="flex min-w-12 flex-1 flex-col items-center text-xs"
              >
                <div className="flex h-40 w-full flex-col items-center justify-end gap-1">
                  <span title={money ? formatAmount(m.value) : undefined}>
                    {money ? formatAmount(m.value, true) : m.value}
                  </span>
                  {/* 85% leaves room for the number above the tallest bar. */}
                  <div className="flex h-[85%] w-full items-end justify-center">
                    <div
                      aria-hidden
                      className="w-full max-w-6 rounded-t bg-primary"
                      style={{ height: share(m.value, max) }}
                    />
                  </div>
                </div>
                <span className="py-1 whitespace-nowrap text-muted-foreground">
                  {monthLabel(m.month)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Card>
  );
}

export function Stat({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <Card className="gap-1 px-5 py-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
    </Card>
  );
}
