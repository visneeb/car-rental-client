"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  modelToFormValues,
  toModelInput,
  toModelUpdate,
  validateModel,
} from "@/components/cars/model-form-values";
import { Field } from "@/components/form/field";
import { FormError } from "@/components/form/form-error";
import { ImageUploadField } from "@/components/form/image-upload-field";
import { SelectField } from "@/components/form/select-field";
import { SubmitButton } from "@/components/form/submit-button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import { useCarOptions } from "@/hooks/use-car-options";
import {
  carModels,
  cars,
  countries,
  errorMessage,
  type CarModel,
} from "@/lib/api";
import { rulesFromJsonSchema, type Rule } from "@/lib/validate";

/** Add a car model, or edit the one with `id`. */
export function ModelForm({ id }: { id?: string }) {
  const [loaded, setLoaded] = useState<{
    model?: CarModel;
    currencies: string[];
    rules: Record<string, Rule[]>;
  } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      id ? carModels.get(id) : undefined,
      countries.list(),
      carModels.createSchema(),
    ])
      .then(([model, all, schema]) =>
        setLoaded({
          model,
          currencies: [...new Set(all.map((c) => c.currencyCode))].sort(),
          rules: rulesFromJsonSchema(schema),
        }),
      )
      .catch((e) => setLoadError(errorMessage(e)));
  }, [id]);

  if (loadError)
    return (
      <p role="alert" className="mx-auto max-w-3xl px-4 py-6 text-destructive">
        {loadError}
      </p>
    );
  if (!loaded)
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  return <Form {...loaded} />;
}

// Separate component so the form's hooks only run once the data has loaded.
function Form({
  model,
  currencies,
  rules,
}: {
  model?: CarModel;
  currencies: string[];
  rules: Record<string, Rule[]>;
}) {
  const router = useRouter();
  const { categories, transmissions, fuelTypes } = useCarOptions();
  const priced = model?.rates.map((r) => r.currencyCode) ?? [];

  const { onSubmit, pending, error, fieldErrors } = useApiForm(
    async (v) => {
      if (model) await carModels.update(model.id, toModelUpdate(v, currencies));
      else await carModels.create(toModelInput(v, currencies));
      router.push(ROUTES.admin.cars);
    },
    (v) => validateModel(v, rules, currencies, priced),
  );

  const initial = model && modelToFormValues(model);
  const f = (name: string) => ({
    name,
    error: fieldErrors[name],
    defaultValue: initial?.[name],
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6"
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {model ? `Edit ${model.brand} ${model.model}` : "Add a car model"}
        </h1>
        {model && (
          <p className="text-sm text-muted-foreground">
            Changes apply to every car of this model.
          </p>
        )}
      </div>
      <FormError error={error} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Brand" {...f("brand")} required />
        <Field label="Model" {...f("model")} required />
        <Field label="Year" {...f("year")} type="number" min={1980} required />
        <SelectField
          label="Category"
          {...f("category")}
          options={categories}
          required
        />
        <SelectField
          label="Transmission"
          {...f("transmission")}
          options={transmissions}
          required
        />
        <SelectField
          label="Fuel type"
          {...f("fuelType")}
          options={fuelTypes}
          required
        />
        <Field
          label="Seats"
          {...f("seats")}
          type="number"
          min={1}
          max={20}
          required
        />
        <Field
          label="Doors"
          {...f("doors")}
          type="number"
          min={1}
          max={6}
          required
        />
        <Field
          label="Large bags"
          {...f("luggageCapacity")}
          type="number"
          min={0}
        />
      </div>

      <ImageUploadField
        label="Photo"
        name="imageUrl"
        error={fieldErrors.imageUrl}
        initialUrl={initial?.imageUrl}
        upload={cars.uploadImage}
      />

      <Field
        label="Features"
        {...f("features")}
        hint="Separate with commas, e.g. Bluetooth, A/C"
      />
      <Field label="Description" {...f("description")} multiline minRows={3} />

      <fieldset className="grid gap-4">
        <legend className="mb-2 font-medium">Prices</legend>
        <p className="text-sm text-muted-foreground">
          Fill in each currency where you rent this model. At least one is
          needed.
        </p>
        {currencies.map((c) => (
          <div key={c} className="grid gap-4 sm:grid-cols-2">
            <Field
              label={`Hourly rate (${c})`}
              {...f(`hourlyRate.${c}`)}
              inputMode="decimal"
              required={priced.includes(c)}
            />
            <Field
              label={`Daily rate (${c})`}
              {...f(`dailyRate.${c}`)}
              inputMode="decimal"
              required={priced.includes(c)}
            />
          </div>
        ))}
      </fieldset>

      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <SubmitButton pending={pending}>
          {model ? "Save changes" : "Add model"}
        </SubmitButton>
        <Link
          href={ROUTES.admin.cars}
          className="mt-2 inline-flex h-10 items-center justify-center rounded-full px-6 text-sm hover:bg-accent"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
