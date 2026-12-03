"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FormHeader, FormPage } from "@/components/form/form-layout";
import { CarFormFields } from "@/components/cars/car-form-fields";
import {
  toCreateCarInput,
  toNewRate,
  validateCar,
} from "@/components/cars/car-form";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import { useCarFormData } from "@/hooks/use-car-form-data";
import { carModels, cars } from "@/lib/api";

export default function NewCarPage() {
  return (
    <Suspense>
      <NewCarForm />
    </Suspense>
  );
}

function NewCarForm() {
  const router = useRouter();
  const preselected = useSearchParams().get("model") ?? "";
  const data = useCarFormData();

  const { onSubmit, pending, error, fieldErrors } = useApiForm(
    async (v) => {
      const rate = toNewRate(v);
      if (rate) await carModels.update(v.modelId ?? "", { rates: [rate] });
      await cars.create(toCreateCarInput(v));
      router.push(ROUTES.admin.cars);
    },
    (v) => validateCar(v, data.rules),
  );

  return (
    <FormPage
      onSubmit={onSubmit}
      noValidate
      header={<FormHeader title="Add a car" />}
      error={error}
      pending={pending}
      submitLabel="Add car"
      cancelHref={ROUTES.admin.cars}
    >
      <CarFormFields
        fieldErrors={fieldErrors}
        data={data}
        initial={{ modelId: preselected }}
      />
    </FormPage>
  );
}
