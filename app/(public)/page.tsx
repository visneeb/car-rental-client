"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CarTile } from "@/components/cars/car-tile";
import { FilterDropdown } from "@/components/shared/filter-chips";
import { LazyListEnd } from "@/components/shared/lazy-list-end";
import { PageHero } from "@/components/shared/page-hero";
import { ROUTES } from "@/config/routes";
import { useLazyList } from "@/hooks/use-lazy-list";
import {
  cars,
  countries,
  errorMessage,
  type Country,
  type PublicCar,
} from "@/lib/api";
import { useSession } from "@/providers/session-context";

const PAGE_SIZE = 24;

export default function HomePage() {
  const router = useRouter();
  // Kept in the URL, so coming back from a car keeps the destination.
  const country = useSearchParams().get("country") ?? undefined;
  const firstName = useSession().user?.profile?.firstName;
  const [all, setAll] = useState<Country[]>([]);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    countries
      .list()
      .then(setAll)
      .catch((e) => setProblem(errorMessage(e)));
  }, []);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8">
      <PageHero
        eyebrow={firstName ? `Welcome back, ${firstName}` : "Car rental"}
        title="Find the right car for your next trip"
      />
      <div className="flex flex-wrap items-center gap-3">
        <FilterDropdown
          title="Destination"
          options={all.map((c) => ({ value: c.code, label: c.name }))}
          value={country ? [country] : []}
          onChange={([code]) =>
            router.replace(
              code ? `${ROUTES.home}?country=${code}` : ROUTES.home,
              { scroll: false },
            )
          }
          single
        />
        {problem && (
          <p role="alert" className="text-sm text-destructive">
            Couldn&apos;t load destinations: {problem}
          </p>
        )}
      </div>
      {/* Remounts per destination, so a slow reply for the previous one is dropped. */}
      <CarList key={country ?? "ALL"} country={country} />
    </main>
  );
}

function CarList({ country }: { country?: string }) {
  const fetchPage = useCallback(
    (page: number) => cars.list({ country, page, pageSize: PAGE_SIZE }),
    [country],
  );
  const { items, hasMore, loading, error, loadMore, endRef } =
    useLazyList<PublicCar>(PAGE_SIZE, fetchPage);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((car) => (
          <CarTile key={car.id} car={car} />
        ))}
      </div>
      <LazyListEnd
        count={items.length}
        hasMore={hasMore}
        loading={loading}
        error={error}
        loadMore={loadMore}
        endRef={endRef}
        empty="No cars available here yet."
      />
    </div>
  );
}
