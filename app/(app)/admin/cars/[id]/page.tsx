"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CarDeleteButton,
  CarStatusSetting,
} from "@/components/cars/car-admin-actions";
import { CarFormFields } from "@/components/cars/car-form-fields";
import { carToFormValues, toUpdateCarInput } from "@/components/cars/car-form";
import { FormError } from "@/components/form/form-error";
import { SubmitButton } from "@/components/form/submit-button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import { useCarFormData } from "@/hooks/use-car-form-data";
import { cars, errorMessage, type CarDetail } from "@/lib/api";
import { validate } from "@/lib/validate";

export default function EditCarPage() {
  const { id } = useParams<{ id: string }>();
  const [car, setCar] = useState<CarDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    cars
      .get(id)
      .then(setCar)
      .catch((e) => setLoadError(errorMessage(e)));
  }, [id]);

  if (loadError)
    return (
      <p role="alert" className="mx-auto max-w-3xl px-4 py-6 text-destructive">
        {loadError}
      </p>
    );
  if (!car)
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  return (
    <>
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-4 px-4 pt-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Edit {car.brand} {car.model}
        </h1>
        <div className="flex flex-wrap items-start gap-2">
          <CarStatusSetting id={car.id} status={car.status} />
          <CarDeleteButton id={car.id} />
        </div>
      </div>
      <EditCarForm car={car} />
    </>
  );
}

// Separate component so the form's hooks only run once the car has loaded.
function EditCarForm({ car }: { car: CarDetail }) {
  const router = useRouter();
  const { places, rules } = useCarFormData();

  const { onSubmit, pending, error, fieldErrors } = useApiForm(
    async (v) => {
      await cars.update(car.id, toUpdateCarInput(v));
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
      <FormError error={error} />

      <CarFormFields
        fieldErrors={fieldErrors}
        places={places}
        initial={carToFormValues(car)}
      />

      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <SubmitButton pending={pending}>Save changes</SubmitButton>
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
