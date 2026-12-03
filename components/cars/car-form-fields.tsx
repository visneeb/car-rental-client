"use client";

import { Field } from "@/components/form/field";
import { ImageUploadField } from "@/components/form/image-upload-field";
import { SelectField } from "@/components/form/select-field";
import { useCarOptions } from "@/hooks/use-car-options";
import { cars } from "@/lib/api";

export function CarFormFields({
  fieldErrors,
  places,
  initial,
}: {
  fieldErrors: Record<string, string>;
  places: { value: string; label: string }[];
  /** Values to start from (edit form), keyed by field name; read once, when mounted. */
  initial?: Record<string, string>;
}) {
  const { categories, transmissions, fuelTypes } = useCarOptions();
  const f = (name: string) => ({
    name,
    error: fieldErrors[name],
    defaultValue: initial?.[name],
  });

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Brand" {...f("brand")} required />
        <Field label="Model" {...f("model")} required />
        <Field label="Year" {...f("year")} type="number" min={1980} required />
        <Field
          label="Licence plate"
          {...f("licensePlate")}
          autoCapitalize="characters"
          autoComplete="off"
          required
        />
        <SelectField
          label="Category"
          {...f("category")}
          options={categories}
          required
        />
        <SelectField
          label="Location"
          {...f("locationId")}
          options={places}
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
        <Field label="Colour" {...f("color")} />
        <Field label="Mileage (km)" {...f("mileageKm")} type="number" min={0} />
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

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Hourly rate"
          {...f("hourlyRate")}
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          required
        />
        <Field
          label="Daily rate"
          {...f("dailyRate")}
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          required
        />
      </div>
    </>
  );
}
