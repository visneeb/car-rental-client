import { CarFront, Fuel, Settings2, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryLabel } from "@/hooks/use-car-categories";
import type { CarSummary } from "@/lib/api";

const cap = (s: string) => s[0] + s.slice(1).toLowerCase();

/** One car in a list; the whole card links to `href`. */
export function CarCard({ car, href }: { car: CarSummary; href?: string }) {
  const body = (
    <Card className="h-full gap-0 overflow-hidden py-0 transition-colors hover:bg-accent/50">
      {car.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={car.imageUrl}
          alt={`${car.brand} ${car.model}`}
          loading="lazy"
          className="aspect-video w-full object-cover"
        />
      ) : (
        <div className="flex aspect-video items-center justify-center bg-muted text-muted-foreground">
          <CarFront className="size-10" aria-hidden />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold">
              {car.brand} {car.model}
            </p>
            <p className="text-sm text-muted-foreground">
              {car.year} · {car.location.city}
            </p>
          </div>
          <Badge variant="secondary">{categoryLabel(car.category)}</Badge>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-1">
            <Users className="size-4" aria-hidden /> {car.seats}
          </li>
          <li className="flex items-center gap-1">
            <Settings2 className="size-4" aria-hidden /> {cap(car.transmission)}
          </li>
          <li className="flex items-center gap-1">
            <Fuel className="size-4" aria-hidden /> {cap(car.fuelType)}
          </li>
        </ul>
        <p className="mt-auto">
          <span className="text-lg font-semibold">
            {car.rate.currencyCode} {car.rate.dailyRate}
          </span>
          <span className="text-sm text-muted-foreground"> / day</span>
        </p>
      </div>
    </Card>
  );

  return href ? (
    <Link
      href={href}
      className="block h-full rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {body}
    </Link>
  ) : (
    body
  );
}

/** Placeholder with the same shape as CarCard. */
export function CarCardSkeleton() {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-6 w-1/3" />
      </div>
    </Card>
  );
}
