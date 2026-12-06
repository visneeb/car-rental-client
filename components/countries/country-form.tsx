"use client";

import { useRouter } from "next/navigation";
import { FormHeader, FormPage } from "@/components/form/form-layout";
import { Field } from "@/components/form/field";
import { SelectField } from "@/components/form/select-field";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import { countries, type CreateCountryInput } from "@/lib/api";

const currencyNames = new Intl.DisplayNames("en", { type: "currency" });
const currencies = Intl.supportedValuesOf("currency").map((c) => ({
  value: c,
  label: `${c} - ${currencyNames.of(c)}`,
}));
const timezones = Intl.supportedValuesOf("timeZone").map((t) => ({
  value: t,
  label: t,
}));

export function CountryForm() {
  const router = useRouter();
  const { onSubmit, pending, error, fieldErrors } = useApiForm(async (v) => {
    await countries.create(v as unknown as CreateCountryInput);
    router.push(ROUTES.admin.cars);
  });
  const f = (name: string) => ({ name, error: fieldErrors[name] });

  return (
    <FormPage
      onSubmit={onSubmit}
      header={<FormHeader title="Add a country" />}
      error={error}
      pending={pending}
      submitLabel="Add country"
      cancelHref={ROUTES.admin.cars}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" {...f("name")} maxLength={100} required />
        <Field
          label="Country code"
          {...f("code")}
          placeholder="2 letters, e.g. SG"
          pattern="[A-Za-z]{2}"
          maxLength={2}
          required
        />
        <SelectField
          label="Currency"
          {...f("currencyCode")}
          options={currencies}
          required
        />
        <SelectField
          label="Timezone"
          {...f("defaultTimezone")}
          options={timezones}
          required
        />
      </div>
    </FormPage>
  );
}
