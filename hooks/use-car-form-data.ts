"use client";

import { useEffect, useState } from "react";
import {
  carModels,
  cars,
  countries,
  errorMessage,
  locations,
  type CarModel,
} from "@/lib/api";
import { rulesFromJsonSchema, type Rule } from "@/lib/validate";

export function useCarFormData() {
  const [places, setPlaces] = useState<
    { value: string; label: string; currency: string }[]
  >([]);
  const [models, setModels] = useState<CarModel[]>([]);
  const [rules, setRules] = useState<Record<string, Rule[]>>({});
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const failed = (e: unknown) => setLoadError(errorMessage(e));
    cars
      .createSchema()
      .then((s) => setRules(rulesFromJsonSchema(s)))
      .catch(() => {});
    carModels.list().then(setModels).catch(failed);
    Promise.all([locations.list(), countries.list()])
      .then(([list, all]) =>
        setPlaces(
          list.map((p) => ({
            value: p.id,
            label: `${p.name} (${p.city}, ${p.country.name})`,
            currency:
              all.find((c) => c.code === p.country.code)?.currencyCode ?? "",
          })),
        ),
      )
      .catch(failed);
  }, []);

  return { places, models, rules, loadError };
}
