import { Card } from "@/components/ui/card";
import type { LocationBookings } from "@/lib/api";
import { locationRows } from "@/lib/booking-csv";
import { formatAmount, share } from "@/lib/report-format";

/** Pick-up branches compared; value columns need a single currency. */
export function LocationTable({
  locations,
  currency,
}: {
  locations: LocationBookings[];
  currency?: string;
}) {
  const rows = locationRows(locations, !!currency);
  const measure = (r: (typeof rows)[number]) => (currency ? r.value : r.count);
  const max = Math.max(0, ...rows.map(measure));
  const headings = [
    "Bookings",
    "Booked",
    ...(currency ? [`Booked value (${currency})`, "Average per booked"] : []),
    "Lost",
  ];

  return (
    <Card className="gap-2 py-4">
      <h3 className="px-4 font-medium">By pick-up location</h3>
      {rows.length === 0 ? (
        <p className="px-4 text-sm text-muted-foreground">
          No bookings in this period.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Bookings by pick-up location</caption>
            <thead>
              <tr className="border-b text-muted-foreground">
                <th scope="col" className="px-4 py-2 text-left font-medium">
                  Location
                </th>
                {headings.map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="px-4 py-2 text-right font-medium"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {rows.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <th
                    scope="row"
                    className="min-w-48 px-4 py-2 text-left font-normal"
                  >
                    {r.name}
                    <span className="block text-muted-foreground">
                      {r.city}
                    </span>
                    {/* Compares booked value, or bookings when no currency is picked. */}
                    <div
                      aria-hidden
                      className="mt-1 h-1.5 rounded-r bg-primary"
                      style={{ width: share(measure(r), max) }}
                    />
                  </th>
                  <td className="px-4 py-2 text-right">{r.count}</td>
                  <td className="px-4 py-2 text-right">{r.booked}</td>
                  {currency && (
                    <>
                      <td className="px-4 py-2 text-right">
                        {formatAmount(r.value)}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {r.booked ? formatAmount(r.average) : "–"}
                      </td>
                    </>
                  )}
                  <td className="px-4 py-2 text-right">{r.lost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
