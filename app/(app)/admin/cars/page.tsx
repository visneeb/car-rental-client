"use client";

import { ChevronDown, Plus } from "lucide-react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { CarModelGroup } from "@/components/cars/car-model-group";
import { groupCars } from "@/components/cars/group-cars";
import { FilterDropdown } from "@/components/shared/filter-chips";
import { SearchInput } from "@/components/shared/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCarOptions } from "@/hooks/use-car-options";
import {
  carModels,
  cars as carsApi,
  errorMessage,
  type AdminCarSummary,
  type CarModel,
} from "@/lib/api";

const DELETED = { value: "DELETED", label: "Deleted" };

const ADD_LINKS = [
  { href: ROUTES.admin.newCountry, label: "Add country" },
  { href: ROUTES.admin.newLocation, label: "Add branch" },
  { href: ROUTES.admin.newModel, label: "Add model" },
  { href: ROUTES.admin.newCar, label: "Add car" },
];

export default function AdminCarsPage() {
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);
  const { categories: categoryOptions, statuses: statusOptions } =
    useCarOptions();
  const [data, setData] = useState<{
    models: CarModel[];
    cars: AdminCarSummary[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([carModels.list(), carsApi.adminList()])
      .then(([models, cars]) => setData({ models, cars }))
      .catch((e) => setError(errorMessage(e)));
  }, []);

  // Filtered here: the endpoint takes one category/status and its text search needs 2+ characters.
  const groups =
    data && groupCars(data.models, data.cars, { query, categories, statuses });
  const searching = query.trim() !== "" || statuses.length > 0;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Cars</h1>
        <div className="hidden gap-2 sm:flex">
          {ADD_LINKS.map(({ href, label }, i) => (
            <Button
              key={href}
              asChild
              variant={i === ADD_LINKS.length - 1 ? "default" : "outline"}
            >
              <Link href={href}>
                <Plus /> {label}
              </Link>
            </Button>
          ))}
        </div>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button className="sm:hidden">
              <Plus /> Add
              <ChevronDown aria-hidden />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={4}
              collisionPadding={16}
              className="z-50 min-w-44 rounded-md border bg-background p-1 shadow-md"
            >
              {ADD_LINKS.map(({ href, label }) => (
                <DropdownMenu.Item key={href} asChild>
                  <Link
                    href={href}
                    className="block rounded-sm px-3 py-2 text-sm outline-none data-highlighted:bg-muted"
                  >
                    {label}
                  </Link>
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search brand, model or plate..."
          className="min-w-60 max-w-sm flex-1"
        />
        <FilterDropdown
          title="Status"
          options={[...statusOptions, DELETED]}
          value={statuses}
          onChange={setStatuses}
        />
        <FilterDropdown
          title="Category"
          options={categoryOptions}
          value={categories}
          onChange={setCategories}
        />
      </div>

      {error ? (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      ) : (
        <div className="space-y-3">
          {!groups
            ? Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))
            : groups.map((g) => (
                <CarModelGroup
                  key={g.model.id}
                  group={g}
                  open={searching && g.shown.length > 0 ? true : undefined}
                />
              ))}
        </div>
      )}
      {groups?.length === 0 && (
        <p className="text-muted-foreground">No cars match.</p>
      )}
    </div>
  );
}
