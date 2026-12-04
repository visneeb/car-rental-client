"use client";

import { CarFront } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BookingForm } from "@/components/bookings/booking-form";
import { FormError } from "@/components/form/form-error";
import { FormHeader } from "@/components/form/form-layout";
import { Thumbnail } from "@/components/shared/thumbnail";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { OPTION_UNIT_LABELS } from "@/config/bookings";
import { ROUTES } from "@/config/routes";
import { enumLabel } from "@/hooks/use-car-options";
import { cars, errorMessage, type PublicCarDetail } from "@/lib/api";

export default function CarPage() {
  const { id } = useParams<{ id: string }>();
  // Remounts per car, so nothing typed for one carries over to another.
  return <CarView key={id} id={id} />;
}

function CarView({ id }: { id: string }) {
  const [car, setCar] = useState<PublicCarDetail | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    cars
      .detail(id)
      .then(setCar)
      .catch((e) => setProblem(errorMessage(e)));
  }, [id]);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6">
      <Link href={ROUTES.home} className="text-sm underline">
        All cars
      </Link>
      <FormError error={problem} />
      {car ? (
        <CarDetails car={car} />
      ) : (
        !problem && <Skeleton className="h-96 w-full rounded-xl" />
      )}
    </main>
  );
}

function CarDetails({ car }: { car: PublicCarDetail }) {
  const { currencyCode } = car.rate;
  const specs = [
    ["Category", enumLabel(car.category)],
    ["Transmission", enumLabel(car.transmission)],
    ["Fuel", enumLabel(car.fuelType)],
    ["Seats", car.seats],
    ["Doors", car.doors],
    ["Large bags", car.luggageCapacity],
    ["Colour", car.color ?? "Not listed"],
  ];
  // The server only accepts add-ons priced in the car's own currency.
  const options = car.options.filter((o) => o.currencyCode === currencyCode);
  const images = car.images.length ? car.images : [{ url: "", altText: null }];

  return (
    <>
      <FormHeader
        title={`${car.brand} ${car.model} ${car.year}`}
        hint={`${car.location.name} · ${car.location.city}, ${car.location.country.name}`}
      />

      <div className="grid gap-2 sm:grid-cols-3">
        {images.map((image, i) => (
          <Thumbnail
            key={image.url}
            url={image.url}
            alt={image.altText ?? `${car.brand} ${car.model}`}
            className={
              i === 0
                ? "aspect-video w-full rounded-xl sm:col-span-3"
                : "aspect-video w-full rounded-lg"
            }
            fallback={<CarFront className="size-10" aria-hidden />}
          />
        ))}
      </div>

      {car.description && <p>{car.description}</p>}

      <dl className="grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-4 text-sm sm:grid-cols-4">
        {specs.map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      {car.features.length > 0 && (
        <ul aria-label="Features" className="flex flex-wrap gap-2">
          {car.features.map((f) => (
            <li key={f}>
              <Badge variant="secondary">{f}</Badge>
            </li>
          ))}
        </ul>
      )}

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Pricing</h2>
        <p className="text-2xl font-semibold">
          {currencyCode} {car.rate.dailyRate}
          <span className="text-base font-normal text-muted-foreground">
            {" "}
            / day · {currencyCode} {car.rate.hourlyRate} / hour
          </span>
        </p>
        {/* Mirrors billablePeriod() in server pricing.service.ts. */}
        <p className="text-sm text-muted-foreground">
          Each full 24 hours is one day. Extra time is charged per started hour,
          or as one more day if it is over 8 hours or you return after 14:00.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Options</h2>
        {options.length === 0 ? (
          <p className="text-muted-foreground">No extras for this car.</p>
        ) : (
          <ul className="divide-y rounded-lg border text-sm">
            {options.map((o) => (
              <li
                key={o.carOptionId}
                className="flex flex-wrap justify-between gap-2 p-3"
              >
                <div>
                  <p className="font-medium">{o.name}</p>
                  {o.description && (
                    <p className="text-muted-foreground">{o.description}</p>
                  )}
                </div>
                <p className="text-right">
                  {o.currencyCode} {o.price} {OPTION_UNIT_LABELS[o.pricingUnit]}
                  <span className="block text-muted-foreground">
                    Up to {o.maxQuantity}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <BookingForm car={car} options={options} />
    </>
  );
}
