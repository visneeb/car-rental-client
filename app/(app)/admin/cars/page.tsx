"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { CarCard, CarCardSkeleton } from "@/components/cars/car-card";
import { FilterDropdown } from "@/components/shared/filter-chips";
import { SearchInput } from "@/components/shared/search-input";
import { useCarOptions } from "@/hooks/use-car-options";
import { cars as carsApi, errorMessage, type AdminCarSummary } from "@/lib/api";

const DELETED = { value: "DELETED", label: "Deleted" };
const statusOf = (c: AdminCarSummary) => (c.deletedAt ? "DELETED" : c.status);

export default function AdminCarsPage() {
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [statuses, setStatuses] = useState<string[]>([]);
  const { categories: categoryOptions, statuses: statusOptions } =
    useCarOptions();
  const [cars, setCars] = useState<AdminCarSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    carsApi
      .adminList()
      .then(setCars)
      .catch((e) => setError(errorMessage(e)));
  }, []);

  // Filtered here: the endpoint takes one category/status and its text search needs 2+ characters.
  const q = query.trim().toLowerCase();
  const shown = cars?.filter(
    (c) =>
      (categories.length === 0 || categories.includes(c.category)) &&
      // Deleted cars are hidden unless the "Deleted" status is picked.
      (statuses.length === 0 ? !c.deletedAt : statuses.includes(statusOf(c))) &&
      `${c.brand} ${c.model} ${c.licensePlate}`.toLowerCase().includes(q),
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Cars</h1>
        <Button asChild>
          <Link href={ROUTES.admin.newCar}>
            <Plus /> Add car
          </Link>
        </Button>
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {!shown
            ? Array.from({ length: 6 }, (_, i) => <CarCardSkeleton key={i} />)
            : shown.map((c) => (
                <CarCard
                  key={c.id}
                  car={c}
                  href={c.deletedAt ? undefined : ROUTES.admin.editCar(c.id)}
                />
              ))}
        </div>
      )}
      {shown?.length === 0 && (
        <p className="text-muted-foreground">No cars match.</p>
      )}
    </div>
  );
}
