"use client";

import { useEffect, useState } from "react";
import type { FilterOption } from "@/components/shared/filter-chips";
import { cars } from "@/lib/api";

// "SUV" stays upper-case; the rest become "Economy", "Sedan", ...
export const categoryLabel = (c: string) =>
  c === "SUV" ? c : c[0] + c.slice(1).toLowerCase();

/** Category filter options from the server; empty until loaded or if the request fails. */
export function useCarCategories() {
  const [options, setOptions] = useState<FilterOption[]>([]);

  useEffect(() => {
    cars
      .categories()
      .then((list) =>
        setOptions(
          list.map((value) => ({ value, label: categoryLabel(value) })),
        ),
      )
      .catch(() => {});
  }, []);

  return options;
}
