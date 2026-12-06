"use client";

import { useCallback } from "react";
import { MyBookingCard } from "@/components/bookings/my-booking-card";
import { CurrencyPicker } from "@/components/shared/currency";
import { LazyListEnd } from "@/components/shared/lazy-list-end";
import { useLazyList } from "@/hooks/use-lazy-list";
import { bookings, type MyBooking } from "@/lib/api";
import { CurrencyProvider } from "@/providers/currency-context";

const PAGE_SIZE = 20;

export default function MyBookingsPage() {
  const fetchPage = useCallback(
    (page: number) => bookings.mine({ page, pageSize: PAGE_SIZE }),
    [],
  );
  const { items, setItems, hasMore, loading, error, loadMore, endRef } =
    useLazyList<MyBooking>(PAGE_SIZE, fetchPage);

  return (
    <CurrencyProvider>
      <CurrencyPicker />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight">My bookings</h1>
        {items.map((b) => (
          <MyBookingCard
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
          empty="You have no bookings yet."
        />
      </main>
    </CurrencyProvider>
  );
}
