import { CarFront, ChevronDown, Pencil, Plus } from "lucide-react";
import Link from "next/link";
import type { groupCars } from "@/components/cars/group-cars";
import { Thumbnail } from "@/components/shared/thumbnail";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/config/routes";
import { enumLabel } from "@/hooks/use-car-options";
import type { AdminCarSummary } from "@/lib/api";

// "3 cars · 2 available · 1 maintenance"
function summary(fleet: AdminCarSummary[]) {
  const counts = new Map<string, number>();
  for (const c of fleet) counts.set(c.status, (counts.get(c.status) ?? 0) + 1);
  return [
    `${fleet.length} ${fleet.length === 1 ? "car" : "cars"}`,
    ...[...counts].map(([s, n]) => `${n} ${enumLabel(s).toLowerCase()}`),
  ].join(" · ");
}

/** One car model; opens to list its cars by licence plate. */
export function CarModelGroup({
  group: { model, fleet, shown },
  open,
}: {
  group: ReturnType<typeof groupCars>[number];
  open?: boolean;
}) {
  return (
    <Card className="gap-0 py-0">
      <details open={open} className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl p-3 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          <Thumbnail
            key={model.imageUrl}
            url={model.imageUrl}
            className="h-14 w-20 shrink-0 rounded-md"
            fallback={<CarFront className="size-6" aria-hidden />}
          />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {model.brand} {model.model} {model.year}
            </p>
            <p className="text-sm text-muted-foreground">{summary(fleet)}</p>
          </div>
          <Badge variant="secondary">{enumLabel(model.category)}</Badge>
          <ChevronDown
            className="size-4 shrink-0 transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="space-y-3 border-t p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {model.rates
                .map((r) => `${r.currencyCode} ${r.dailyRate} / day`)
                .join(" · ")}
            </p>
            <div className="flex gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href={ROUTES.admin.editModel(model.id)}>
                  <Pencil aria-hidden /> Edit model
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href={ROUTES.admin.newCarOfModel(model.id)}>
                  <Plus aria-hidden /> Add car
                </Link>
              </Button>
            </div>
          </div>
          {shown.length === 0 ? (
            <p className="text-sm text-muted-foreground">No cars to show.</p>
          ) : (
            <ul className="divide-y">
              {shown.map((c) => {
                const row = (
                  <>
                    <span className="font-medium">{c.licensePlate}</span>
                    <span className="flex-1 text-muted-foreground">
                      {[c.location?.city, c.color].filter(Boolean).join(" · ")}
                    </span>
                    <Badge variant={c.deletedAt ? "destructive" : "outline"}>
                      {c.deletedAt ? "Deleted" : enumLabel(c.status)}
                    </Badge>
                  </>
                );
                const layout = "flex items-center gap-3 px-2 py-2 text-sm";
                return (
                  <li key={c.id}>
                    {c.deletedAt ? (
                      <div className={`${layout} opacity-60`}>{row}</div>
                    ) : (
                      <Link
                        href={ROUTES.admin.editCar(c.id)}
                        className={`${layout} rounded-md outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50`}
                      >
                        {row}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </details>
    </Card>
  );
}
