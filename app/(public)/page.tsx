"use client";

import { MapPin } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CarTile } from "@/components/cars/car-tile";
import { CountrySearch } from "@/components/cars/country-search";
import { FormError } from "@/components/form/form-error";
import {
  IconCardSection,
  IconCardSectionSkeleton,
} from "@/components/shared/icon-card-section";
import { LazyListEnd } from "@/components/shared/lazy-list-end";
import { PageHero } from "@/components/shared/page-hero";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { useLazyList } from "@/hooks/use-lazy-list";
import {
  cars,
  countries,
  errorMessage,
  type Country,
  type Destination,
  type PublicCar,
} from "@/lib/api";
import { useSession } from "@/providers/session-context";

const PAGE_SIZE = 24;

// Not a country code, so it can share the `country` parameter.
const ALL = "all";

export default function HomePage() {
  // Kept in the URL, so Back and shared links keep the destination.
  const params = useSearchParams();
  const country = params.get("country");
  const city = params.get("city") ?? undefined;
  const firstName = useSession().user?.profile?.firstName;
  const [all, setAll] = useState<Destination[]>();
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    countries
      .destinations()
      .then(setAll)
      .catch((e) => setProblem(errorMessage(e)));
  }, []);

  const name = all?.find((c) => c.code === country)?.name ?? country;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8">
      <PageHero
        eyebrow={firstName ? `Welcome back, ${firstName}` : "Car rental"}
        title="Find the right car for your next trip"
      />
      {country ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight">
              {country === ALL
                ? "All cars"
                : `Cars in ${city ? `${city}, ${name}` : name}`}
            </h2>
            <Button asChild variant="outline">
              <Link href={ROUTES.home}>Change destination</Link>
            </Button>
          </div>
          {/* Remounts per destination, so a slow reply for the previous one is dropped. */}
          <CarList
            key={`${country}|${city ?? ""}`}
            country={country === ALL ? undefined : country}
            city={city}
          />
        </>
      ) : (
        <>
          {all && all.length > 0 && <CountrySearch countries={all} />}
          <Destinations countries={all} problem={problem} />
          <p className="text-center">
            <Link
              href={ROUTES.destination(ALL)}
              className="text-sm underline underline-offset-4"
            >
              Browse all cars
            </Link>
          </p>
        </>
      )}
    </main>
  );
}

function Destinations({
  countries,
  problem,
}: {
  countries?: Country[];
  problem: string | null;
}) {
  if (problem)
    return <FormError error={`Couldn't load destinations: ${problem}`} />;
  if (!countries) return <IconCardSectionSkeleton count={3} />;
  if (countries.length === 0)
    return <p className="text-muted-foreground">No destinations yet.</p>;
  return (
    <IconCardSection
      id="destinations"
      title="Where are you going?"
      items={countries.map((c) => ({
        href: ROUTES.destination(c.code),
        title: c.name,
        blurb: `Prices in ${c.currencyCode}`,
        icon: MapPin,
      }))}
    />
  );
}

function CarList({ country, city }: { country?: string; city?: string }) {
  const fetchPage = useCallback(
    (page: number) => cars.list({ country, city, page, pageSize: PAGE_SIZE }),
    [country, city],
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
