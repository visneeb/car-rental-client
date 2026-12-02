"use client";

import { useEffect, useState } from "react";
import { cars, locations } from "@/lib/api";
import { rulesFromJsonSchema, type Rule } from "@/lib/validate";

export function useCarFormData() {
  const [places, setPlaces] = useState<{ value: string; label: string }[]>([]);
  const [rules, setRules] = useState<Record<string, Rule[]>>({});

  useEffect(() => {
    cars
      .createSchema()
      .then((s) => setRules(rulesFromJsonSchema(s)))
      .catch(() => {});
    locations
      .list()
      .then((list) =>
        setPlaces(
          list.map((p) => ({
            value: p.id,
            label: `${p.name} (${p.city}, ${p.country.name})`,
          })),
        ),
      )
      .catch(() => {});
  }, []);

  return { places, rules };
}
