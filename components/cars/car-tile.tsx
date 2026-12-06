import { CarFront } from "lucide-react";
import Link from "next/link";
import { Estimate } from "@/components/shared/currency";
import { Thumbnail } from "@/components/shared/thumbnail";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/config/routes";
import { enumLabel } from "@/hooks/use-car-options";
import type { PublicCar } from "@/lib/api";

/** A car in the public list; the whole card opens its page. */
export function CarTile({ car }: { car: PublicCar }) {
  return (
    <Link
      href={ROUTES.car(car.id)}
      className="rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Card className="h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md">
        <Thumbnail
          key={car.imageUrl}
          url={car.imageUrl}
          className="aspect-video w-full"
          fallback={<CarFront className="size-8" aria-hidden />}
        />
        <div className="space-y-1 p-4">
          <h2 className="font-semibold">
            {car.brand} {car.model} {car.year}
          </h2>
          <p className="text-sm text-muted-foreground">
            {enumLabel(car.category)} · {enumLabel(car.transmission)} ·{" "}
            {car.seats} seats{car.color && ` · ${car.color}`}
          </p>
          <p className="text-sm">
            {car.location.city}, {car.location.country.name}
          </p>
          <p className="pt-1 text-lg font-semibold">
            {car.rate.currencyCode} {car.rate.dailyRate}
            <span className="text-sm font-normal text-muted-foreground">
              {" "}
              / day
            </span>
          </p>
          <Estimate
            amount={car.rate.dailyRate}
            currency={car.rate.currencyCode}
          />
        </div>
      </Card>
    </Link>
  );
}
