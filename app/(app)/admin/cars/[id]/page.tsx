"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CarDeleteButton,
  CarStatusSetting,
} from "@/components/cars/car-admin-actions";
import { CarAddOnSettings } from "@/components/cars/car-add-ons";
import { FormHeader, FormPage } from "@/components/form/form-layout";
import { PanelTabs } from "@/components/shared/panel-tabs";
import { CarFormFields } from "@/components/cars/car-form-fields";
import {
  carToFormValues,
  toNewRate,
  toUpdateCarInput,
  validateCar,
} from "@/components/cars/car-form";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routes";
import { useApiForm } from "@/hooks/use-api-form";
import { useCarFormData } from "@/hooks/use-car-form-data";
import { carModels, cars, errorMessage, type CarDetail } from "@/lib/api";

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
      <div className="mx-auto w-full max-w-3xl px-4 pt-6">
        <FormHeader
          title={`${car.brand} ${car.model} · ${car.licensePlate}`}
          hint={
            <Link
              href={ROUTES.admin.editModel(car.modelId)}
              className="underline"
            >
              Edit model details, photo and price
            </Link>
          }
          actions={
            <div className="flex flex-wrap items-start gap-2">
              <CarStatusSetting id={car.id} status={car.status} />
              <CarDeleteButton id={car.id} />
            </div>
          }
        />
      </div>
      <PanelTabs
        label="Car settings"
        defaultValue="details"
        className="pt-4"
        listClassName="mx-auto w-[calc(100%-2rem)] max-w-[46rem]"
        tabs={[
          {
            value: "details",
            label: "Details",
            content: <EditCarForm car={car} />,
          },
          {
            value: "addons",
            label: "Add-ons",
            content: <CarAddOnSettings carId={car.id} />,
          },
        ]}
      />
    </>
  );
}

// Separate component so the form's hooks only run once the car has loaded.
function EditCarForm({ car }: { car: CarDetail }) {
  const router = useRouter();
  const data = useCarFormData();

  const { onSubmit, pending, error, fieldErrors } = useApiForm(
    async (v) => {
      const rate = toNewRate(v);
      if (rate) await carModels.update(v.modelId ?? "", { rates: [rate] });
      await cars.update(car.id, toUpdateCarInput(v));
      router.push(ROUTES.admin.cars);
    },
    (v) => validateCar(v, data.rules),
  );

  return (
    <FormPage
      onSubmit={onSubmit}
      noValidate
      error={error}
      pending={pending}
      submitLabel="Save changes"
      cancelHref={ROUTES.admin.cars}
    >
      <CarFormFields
        fieldErrors={fieldErrors}
        data={data}
        initial={carToFormValues(car)}
      />
    </FormPage>
  );
}
