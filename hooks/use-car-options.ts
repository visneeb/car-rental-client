"use client";

import { useEffect, useState } from "react";
import type { FilterOption } from "@/components/shared/filter-chips";
import { cars } from "@/lib/api";

// "SUV" stays upper-case; the rest become "Economy", "Petrol", "Maintenance", ...
export const enumLabel = (c: string) =>
  c === "SUV" ? c : c[0] + c.slice(1).toLowerCase();

const EMPTY = {
  categories: [] as FilterOption[],
  transmissions: [] as FilterOption[],
  fuelTypes: [] as FilterOption[],
  statuses: [] as FilterOption[],
};
export type CarOptions = typeof EMPTY;

const toOptions = (list: string[]): FilterOption[] =>
  list.map((value) => ({ value, label: enumLabel(value) }));

// One request per page load, shared by every component that asks; a failure is retried next time.
let request: Promise<CarOptions> | null = null;
const load = () =>
  (request ??= cars
    .options()
    .then((o) => ({
      categories: toOptions(o.categories),
      transmissions: toOptions(o.transmissions),
      fuelTypes: toOptions(o.fuelTypes),
      statuses: toOptions(o.statuses),
    }))
    .catch((e) => {
      request = null;
      throw e;
    }));

/** The server's choice lists (categories, transmissions, fuel types, statuses); empty until loaded. */
export function useCarOptions(): CarOptions {
  const [options, setOptions] = useState(EMPTY);

  useEffect(() => {
    load()
      .then(setOptions)
      .catch(() => {});
  }, []);

  return options;
}
