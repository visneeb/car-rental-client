"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CarFormFields } from "@/components/cars/car-form-fields";
import {
  toCreateCarInput,
  toNewRate,
  validateCar,
} from "@/components/cars/car-form";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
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
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6"
    >
      <h1 className="text-2xl font-semibold tracking-tight">Add a car</h1>
      <FormError error={error} />

      <CarFormFields
        fieldErrors={fieldErrors}
        data={data}
        initial={{ modelId: preselected }}
      />

      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <SubmitButton pending={pending}>Add car</SubmitButton>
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
