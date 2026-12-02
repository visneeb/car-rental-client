"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CarFormFields } from "@/components/cars/car-form-fields";
import { toCreateCarInput } from "@/components/cars/car-form";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import { useCarFormData } from "@/hooks/use-car-form-data";
import { cars } from "@/lib/api";
import { validate } from "@/lib/validate";

export default function NewCarPage() {
  const router = useRouter();
  const { places, rules } = useCarFormData();

  const { onSubmit, pending, error, fieldErrors } = useApiForm(
    async (v) => {
      await cars.create(toCreateCarInput(v));
      router.push(ROUTES.admin.cars);
    },
    (v) => validate(v, rules),
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6"
    >
      <h1 className="text-2xl font-semibold tracking-tight">Add a car</h1>
      <FormError error={error} />

      <CarFormFields fieldErrors={fieldErrors} places={places} />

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
