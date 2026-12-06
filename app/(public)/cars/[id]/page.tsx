"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BookingForm } from "@/components/bookings/booking-form";
import { CarPricing } from "@/components/cars/car-pricing";
import { CarSlideshow } from "@/components/cars/car-slideshow";
import { FormError } from "@/components/form/form-error";
import { FormHeader } from "@/components/form/form-layout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6 lg:max-w-6xl">
      {/* Back to the car's own country; to the destination choice until the car loads. */}
      <Link
        href={car ? ROUTES.destination(car.location.country.code) : ROUTES.home}
        className="text-sm underline"
      >
        {car ? `Cars in ${car.location.country.name}` : "Destinations"}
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

  return (
    <>
      <FormHeader
        title={`${car.brand} ${car.model} ${car.year}`}
        hint={`${car.location.name} · ${car.location.city}, ${car.location.country.name}`}
      />

      {/* lg and up: the booking form sits beside the details; below that, under them. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_28rem] lg:items-start">
        <div className="min-w-0 space-y-6">
          <CarSlideshow
            images={car.images}
            name={`${car.brand} ${car.model}`}
          />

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

          <CarPricing rate={car.rate} />
        </div>
        <div className="lg:sticky lg:top-6">
          <BookingForm car={car} options={options} />
        </div>
      </div>
    </>
  );
}
