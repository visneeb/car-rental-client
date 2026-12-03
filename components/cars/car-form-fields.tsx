"use client";

import Link from "next/link";
import { useState } from "react";
import { FormSection } from "@/components/form/form-layout";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { SelectField } from "@/components/form/select-field";
import { ROUTES } from "@/config/routes";
import type { useCarFormData } from "@/hooks/use-car-form-data";

/** One physical car: which model, where it is, and what is unique to it. */
export function CarFormFields({
  fieldErrors,
  data,
  initial,
}: {
  fieldErrors: Record<string, string>;
  data: ReturnType<typeof useCarFormData>;
  initial?: Record<string, string>;
}) {
  const { places, models, loadError } = data;
  const [modelId, setModelId] = useState(initial?.modelId ?? "");
  const [locationId, setLocationId] = useState(initial?.locationId ?? "");
  const f = (name: string) => ({
    name,
    error: fieldErrors[name],
    defaultValue: initial?.[name],
  });

  const model = models.find((m) => m.id === modelId);
  const currency = places.find((p) => p.value === locationId)?.currency;
  const unpriced =
    model && currency && !model.rates.some((r) => r.currencyCode === currency);

  return (
    <>
      <FormError error={loadError} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Car model"
          {...f("modelId")}
          options={models.map((m) => ({
            value: m.id,
            label: `${m.brand} ${m.model} ${m.year}`,
          }))}
          onChange={(e) => setModelId(e.target.value)}
          required
        />
        <SelectField
          label="Location"
          {...f("locationId")}
          options={places}
          onChange={(e) => setLocationId(e.target.value)}
          required
        />
        <Field
          label="Licence plate"
          {...f("licensePlate")}
          autoCapitalize="characters"
          autoComplete="off"
          required
        />
        <Field label="Colour" {...f("color")} />
        <Field label="Mileage (km)" {...f("mileageKm")} type="number" min={0} />
      </div>
      <p className="text-sm text-muted-foreground">
        Model not listed?{" "}
        <Link href={ROUTES.admin.newModel} className="underline">
          Add a car model
        </Link>
      </p>

      {unpriced && (
        <FormSection
          title={`${model.brand} ${model.model} has no price in ${currency} yet`}
          hint="Set it here; it applies to every car of this model."
          className="sm:grid-cols-2"
        >
          <input type="hidden" name="priceCurrency" value={currency} />
          <Field
            label={`Hourly rate (${currency})`}
            name="hourlyRate"
            error={fieldErrors.hourlyRate}
            inputMode="decimal"
            required
          />
          <Field
            label={`Daily rate (${currency})`}
            name="dailyRate"
            error={fieldErrors.dailyRate}
            inputMode="decimal"
            required
          />
        </FormSection>
      )}
    </>
  );
}
