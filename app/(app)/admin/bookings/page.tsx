"use client";

import { useCallback, useState } from "react";
import { BookingCard } from "@/components/bookings/booking-card";
import { FilterDropdown } from "@/components/shared/filter-chips";
import { LazyListEnd } from "@/components/shared/lazy-list-end";
import { BOOKING_STATUS_LABELS } from "@/config/bookings";
import { useLazyList } from "@/hooks/use-lazy-list";
import { bookings, type AdminBooking, type BookingStatus } from "@/lib/api";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = Object.entries(BOOKING_STATUS_LABELS).map(
  ([value, label]) => ({ value, label }),
);

export default function AdminBookingsPage() {
  // Opens on what needs a decision.
  const [selected, setSelected] = useState<string[]>(["PENDING"]);
  const status = selected[0] as BookingStatus | undefined; // none means all

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Bookings</h1>
        <FilterDropdown
          title="Status"
          options={STATUS_OPTIONS}
          value={selected}
          onChange={setSelected}
          single
        />
      </div>
      {/* Remounts per filter, so a slow reply for the previous one is dropped. */}
      <BookingList key={status ?? "ALL"} status={status} />
    </div>
  );
}

function BookingList({ status }: { status?: BookingStatus }) {
  const fetchPage = useCallback(
    (page: number) => bookings.adminList({ status, page, pageSize: PAGE_SIZE }),
    [status],
  );
  const { items, setItems, hasMore, loading, error, loadMore, endRef } =
    useLazyList<AdminBooking>(PAGE_SIZE, fetchPage);

  // A changed booking leaves the list unless it still matches the filter.
  const onChanged = (updated: AdminBooking) =>
    setItems((current) =>
      current.flatMap((b) => {
        if (b.id !== updated.id) return [b];
        return !status || status === updated.status ? [updated] : [];
      }),
    );

  return (
    <>
      {items.map((b) => (
        <BookingCard key={b.id} booking={b} onChanged={onChanged} />
      ))}

      <LazyListEnd
        count={items.length}
        hasMore={hasMore}
        loading={loading}
        error={error}
        loadMore={loadMore}
        endRef={endRef}
        empty={
          status === "PENDING"
            ? "Nothing is waiting for approval."
            : "No bookings."
        }
      />
    </>
  );
}
