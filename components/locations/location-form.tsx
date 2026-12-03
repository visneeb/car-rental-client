"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormHeader, FormPage } from "@/components/form/form-layout";
import { Field } from "@/components/form/field";
import { SelectField } from "@/components/form/select-field";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import {
  countries,
  errorMessage,
  locations,
  type Country,
  type CreateLocationInput,
} from "@/lib/api";

export function LocationForm() {
  const router = useRouter();
  const [all, setAll] = useState<Country[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [countryCode, setCountryCode] = useState("");
  const [changingTimezone, setChangingTimezone] = useState(false);
  const { onSubmit, pending, error, fieldErrors } = useApiForm(async (v) => {
    await locations.create(v as unknown as CreateLocationInput);
    router.push(ROUTES.admin.cars);
  });
  const f = (name: string) => ({ name, error: fieldErrors[name] });

  useEffect(() => {
    countries
      .list()
      .then(setAll)
      .catch((e) => setLoadError(errorMessage(e)));
  }, []);

  // The country's own timezone is preselected; it may be an alias the list lacks.
  const defaultTimezone = all.find(
    (c) => c.code === countryCode,
  )?.defaultTimezone;
  const timezones = [
    ...new Set([
      ...Intl.supportedValuesOf("timeZone"),
      ...(defaultTimezone ? [defaultTimezone] : []),
    ]),
  ].map((t) => ({ value: t, label: t }));

  return (
    <FormPage
      onSubmit={onSubmit}
      header={<FormHeader title="Add a branch" />}
      error={loadError ?? error}
      pending={pending}
      submitLabel="Add branch"
      cancelHref={ROUTES.admin.cars}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Full width, so the timezone line under it doesn't leave a gap beside it. */}
        <div className="grid gap-2 sm:col-span-2">
          <SelectField
            label="Country"
            {...f("countryCode")}
            options={all.map((c) => ({
              value: c.code,
              label: `${c.name} (${c.currencyCode})`,
            }))}
            onChange={(e) => {
              setCountryCode(e.target.value);
              setChangingTimezone(false); // back to the new country's timezone
            }}
            required
          />
          {changingTimezone || fieldErrors.timezone ? (
            <SelectField
              key={countryCode}
              label="Timezone"
              {...f("timezone")}
              options={timezones}
              defaultValue={defaultTimezone ?? ""}
              autoFocus
              required
            />
          ) : (
            defaultTimezone && (
              <p className="text-sm text-muted-foreground">
                <input type="hidden" name="timezone" value={defaultTimezone} />
                Timezone: {defaultTimezone}{" "}
                <button
                  type="button"
                  aria-label="Change timezone"
                  className="rounded-sm text-primary underline outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  onClick={() => setChangingTimezone(true)}
                >
                  Change
                </button>
              </p>
            )
          )}
        </div>
        <Field label="Branch name" {...f("name")} maxLength={150} required />
        <Field
          label="Branch code"
          {...f("code")}
          placeholder="Unique, e.g. SIN-CHG"
          maxLength={20}
          required
        />
        <Field label="City" {...f("city")} maxLength={100} required />
        <Field label="Phone" {...f("phone")} type="tel" maxLength={30} />
      </div>
      <Field label="Address" {...f("address")} multiline minRows={3} required />
    </FormPage>
  );
}
