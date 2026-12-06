"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import {
  modelToFormValues,
  toModelInput,
  toModelUpdate,
  validateModel,
} from "@/components/cars/model-form-values";
import { FormHeader, FormPage } from "@/components/form/form-layout";
import { Field } from "@/components/form/field";
import { ImageUploadField } from "@/components/form/image-upload-field";
import { SelectField } from "@/components/form/select-field";
import { PanelTabs } from "@/components/shared/panel-tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import { useCarOptions } from "@/hooks/use-car-options";
import {
  carModels,
  cars,
  countries,
  errorMessage,
  fieldErrors as toFieldErrors,
  type CarModel,
  type Country,
} from "@/lib/api";
import { rulesFromJsonSchema, type Rule } from "@/lib/validate";

const PANEL = "flex flex-col gap-6 pt-6";

/** Add a car model, or edit the one with `id`. */
export function ModelForm({ id }: { id?: string }) {
  const [loaded, setLoaded] = useState<{
    model?: CarModel;
    countries: Country[];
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
          countries: all,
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
  countries: allCountries,
  rules,
}: {
  model?: CarModel;
  countries: Country[];
  rules: Record<string, Rule[]>;
}) {
  const router = useRouter();
  const { categories, transmissions, fuelTypes } = useCarOptions();
  const priced = model?.rates.map((r) => r.currencyCode) ?? [];
  const [added, setAdded] = useState<string[]>([]);
  // Only currencies with a price are shown; the rest are picked from the dropdown.
  const currencies = [...priced, ...added];
  const currencyNames = new Intl.DisplayNames("en", { type: "currency" });
  const usedBy = (currency: string) =>
    allCountries
      .filter((c) => c.currencyCode === currency)
      .map((c) => c.name)
      .join(", ");
  const describe = (c: string) =>
    [c, currencyNames.of(c), usedBy(c)].filter(Boolean).join(" · ");
  const addable = [...new Set(allCountries.map((c) => c.currencyCode))]
    .filter((c) => !currencies.includes(c))
    .sort()
    .map((c) => ({ value: c, label: describe(c) }));

  const [tab, setTab] = useState("details");
  // Open the tab holding the first error, so it is never left hidden.
  const showTabOf = (errors: Record<string, string>) => {
    const [first] = Object.keys(errors);
    if (first) setTab(/rate|addCurrency/i.test(first) ? "prices" : "details");
  };

  const { onSubmit, pending, error, fieldErrors } = useApiForm(
    async (v) => {
      try {
        if (model)
          await carModels.update(model.id, toModelUpdate(v, currencies));
        else await carModels.create(toModelInput(v, currencies));
      } catch (err) {
        showTabOf(toFieldErrors(err));
        throw err;
      }
      router.push(ROUTES.admin.cars);
    },
    (v) => {
      const errors = validateModel(v, rules, currencies);
      flushSync(() => showTabOf(errors)); // a hidden input can't take focus
      return errors;
    },
  );

  const initial = model && modelToFormValues(model);
  const f = (name: string) => ({
    name,
    error: fieldErrors[name],
    defaultValue: initial?.[name],
  });

  return (
    <FormPage
      onSubmit={onSubmit}
      noValidate
      header={
        <FormHeader
          title={
            model ? `Edit ${model.brand} ${model.model}` : "Add a car model"
          }
          hint={model && "Changes apply to every car of this model."}
        />
      }
      error={error}
      pending={pending}
      submitLabel={model ? "Save changes" : "Add model"}
      cancelHref={ROUTES.admin.cars}
    >
      <PanelTabs
        label="Model settings"
        value={tab}
        onValueChange={setTab}
        tabs={[
          {
            value: "details",
            label: "Details",
            content: (
              <div className={PANEL}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Brand" {...f("brand")} required />
                  <Field label="Model" {...f("model")} required />
                  <Field
                    label="Year"
                    {...f("year")}
                    type="number"
                    min={1980}
                    required
                  />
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
                  placeholder="Separate with commas, e.g. Bluetooth, A/C"
                />
                <Field
                  label="Description"
                  {...f("description")}
                  multiline
                  minRows={3}
                />
              </div>
            ),
          },
          {
            value: "prices",
            label: "Prices",
            content: (
              <div className={PANEL}>
                {currencies.map((c) => (
                  <div key={c} className="grid gap-3 rounded-xl border p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">{describe(c)}</p>
                      {/* Saved prices can't be removed, only ones added just now. */}
                      {!priced.includes(c) && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Remove ${c}`}
                          onClick={() =>
                            setAdded((a) => a.filter((x) => x !== c))
                          }
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field
                        label={`Hourly rate (${c})`}
                        {...f(`hourlyRate.${c}`)}
                        inputMode="decimal"
                        required
                      />
                      <Field
                        label={`Daily rate (${c})`}
                        {...f(`dailyRate.${c}`)}
                        inputMode="decimal"
                        required
                      />
                    </div>
                  </div>
                ))}
                {addable.length > 0 && (
                  <SelectField
                    label="Add a currency"
                    name="addCurrency"
                    options={addable}
                    error={
                      currencies.length === 0
                        ? fieldErrors.addCurrency
                        : undefined
                    }
                    onChange={(e) => {
                      const code = e.target.value; // read now: the select remounts and resets
                      setAdded((a) => [...a, code]);
                    }}
                  />
                )}
              </div>
            ),
          },
        ]}
      />
    </FormPage>
  );
}
