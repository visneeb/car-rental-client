"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Stat } from "@/components/admin/booking-summary-report";
import { FormError } from "@/components/form/form-error";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routes";
import { bookings, errorMessage, type BookingSummary } from "@/lib/api";

/** All-time headline numbers on the dashboard; the detail lives on the Reports page. */
export function BookingHeadlines() {
  const [summary, setSummary] = useState<BookingSummary>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    bookings.summary({}).then(setSummary, (err) => setError(errorMessage(err)));
  }, []);

  return (
    <section aria-labelledby="headlines" className="mt-14 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 id="headlines" className="text-2xl font-semibold tracking-tight">
          Bookings
        </h2>
        <Link
          href={ROUTES.admin.reports}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          View full report
        </Link>
      </div>
      {error ? (
        <FormError error={error} />
      ) : !summary ? (
        <Skeleton className="h-24 w-full rounded-xl" />
      ) : (
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Stat label="All bookings" value={summary.totalCount} />
          <Stat
            label="Waiting for approval"
            value={
              summary.byStatus.find((s) => s.status === "PENDING")?.count ?? 0
            }
          />
          <Stat label="Booked" value={summary.bookedCount} />
        </dl>
      )}
    </section>
  );
}
