"use client";

import { useCallback } from "react";
import { BookingCard } from "@/components/bookings/booking-card";
import { LazyListEnd } from "@/components/shared/lazy-list-end";
import { useLazyList } from "@/hooks/use-lazy-list";
import { bookings, type AdminBooking } from "@/lib/api";

const PAGE_SIZE = 20;

/** Every booking this user made as a customer, newest first. */
export function UserBookings({ userId }: { userId: string }) {
  const fetchPage = useCallback(
    (page: number) => bookings.adminList({ userId, page, pageSize: PAGE_SIZE }),
    [userId],
  );
  const { items, setItems, hasMore, loading, error, loadMore, endRef } =
    useLazyList<AdminBooking>(PAGE_SIZE, fetchPage);

  return (
    <>
      {items.map((b) => (
        <BookingCard
          key={b.id}
          booking={b}
          onChanged={(updated) =>
            setItems((current) =>
              current.map((x) => (x.id === updated.id ? updated : x)),
            )
          }
        />
      ))}
      <LazyListEnd
        count={items.length}
        hasMore={hasMore}
        loading={loading}
        error={error}
        loadMore={loadMore}
        endRef={endRef}
        empty="No bookings."
      />
    </>
  );
}
