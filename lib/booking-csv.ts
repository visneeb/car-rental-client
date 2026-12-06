import { BOOKING_STATUS_LABELS } from "@/config/bookings";
import type {
  BookingSummary,
  CurrencyAmount,
  LocationBookings,
} from "@/lib/api";

export const currenciesIn = (summary: BookingSummary) =>
  [
    ...new Set(
      summary.byStatus.flatMap((s) => s.amounts.map((a) => a.currencyCode)),
    ),
  ].sort();

/** The same summary with only one currency's bookings. */
export function forCurrency(
  summary: BookingSummary,
  code: string,
): BookingSummary {
  const only = <T extends { amounts: CurrencyAmount[] }>(row: T) => {
    const amounts = row.amounts.filter((a) => a.currencyCode === code);
    return { ...row, amounts, count: amounts[0]?.count ?? 0 };
  };
  const byStatus = summary.byStatus.map(only);
  const bookedAmounts = summary.bookedAmounts.filter(
    (a) => a.currencyCode === code,
  );
  return {
    totalCount: byStatus.reduce((sum, s) => sum + s.count, 0),
    bookedCount: bookedAmounts[0]?.count ?? 0,
    bookedAmounts,
    byStatus,
    byMonth: summary.byMonth.map(only),
    byLocation: summary.byLocation.flatMap((l) => {
      const currencies = l.currencies.filter((c) => c.currencyCode === code);
      return currencies.length ? [{ ...l, currencies }] : [];
    }),
  };
}

/** One row per branch, strongest first: by booked value if `byValue` (single currency only), else by bookings. */
export function locationRows(locations: LocationBookings[], byValue: boolean) {
  return locations
    .map((l) => {
      const sum = (key: "count" | "booked" | "lost") =>
        l.currencies.reduce((n, c) => n + c[key], 0);
      const value = byValue ? Number(l.currencies[0]?.amount ?? 0) : 0;
      const booked = sum("booked");
      return {
        id: l.id,
        name: l.name,
        city: l.city,
        count: sum("count"),
        booked,
        lost: sum("lost"),
        value,
        average: booked ? value / booked : 0,
      };
    })
    .sort((a, b) => b.value - a.value || b.count - a.count);
}

// Branch names are typed by people: quote delimiters and stop spreadsheets reading them as formulas.
const cell = (v: string | number) => {
  const text = String(v).replace(/^[=+\-@\t\r]/, "'$&");
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export function summaryToCsv(summary: BookingSummary) {
  const rows: (string | number)[][] = [
    ["Section", "Name", "Currency", "Bookings", "Value", "Booked", "Lost"],
  ];
  for (const s of summary.byStatus) {
    const name = BOOKING_STATUS_LABELS[s.status];
    if (s.amounts.length === 0) rows.push(["Status", name, "", 0, ""]);
    for (const a of s.amounts)
      rows.push(["Status", name, a.currencyCode, a.count, a.amount]);
  }
  // Month values are booked value only, unlike the status rows.
  for (const m of summary.byMonth) {
    if (m.amounts.length === 0)
      rows.push(["Month (booked value)", m.month, "", 0, ""]);
    for (const a of m.amounts)
      rows.push([
        "Month (booked value)",
        m.month,
        a.currencyCode,
        a.count,
        a.amount,
      ]);
  }
  for (const l of summary.byLocation)
    for (const c of l.currencies)
      rows.push([
        "Location (booked value)",
        `${l.name}, ${l.city}`,
        c.currencyCode,
        c.count,
        c.amount,
        c.booked,
        c.lost,
      ]);
  return rows.map((r) => r.map(cell).join(",")).join("\r\n");
}

export function downloadCsv(filename: string, csv: string) {
  // The BOM makes Excel read non-English names as UTF-8.
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
