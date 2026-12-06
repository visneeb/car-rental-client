import type {
  CarDetail,
  CreateCarInput,
  ModelRate,
  UpdateCarInput,
} from "@/lib/api";
import { validate, type Rule } from "@/lib/validate";

/* Form values are all strings; the server wants numbers. */
export function toCreateCarInput(v: Record<string, string>): CreateCarInput {
  return {
    modelId: v.modelId ?? "",
    locationId: v.locationId ?? "",
    licensePlate: v.licensePlate ?? "",
    color: v.color,
    mileageKm: v.mileageKm === undefined ? undefined : Number(v.mileageKm),
  };
}

export function toUpdateCarInput(v: Record<string, string>): UpdateCarInput {
  const create = toCreateCarInput(v);
  return {
    ...create,
    color: v.color ?? null,
    mileageKm: create.mileageKm ?? null,
  };
}

/** Existing car as the form's string values, for the inputs' default values. */
export function carToFormValues(car: CarDetail): Record<string, string> {
  return Object.fromEntries(
    Object.entries(car)
      .filter(([, v]) => v !== null && v !== undefined)
      .map(([k, v]) => [k, String(v)]),
  );
}

const MONEY = /^\d{1,10}(\.\d{1,2})?$/;

/** Errors for price inputs that must be filled in. */
export function rateErrors(
  v: Record<string, string>,
  keys: string[],
): Record<string, string> {
  return Object.fromEntries(
    keys.flatMap((k) => {
      const value = v[k]?.trim();
      if (!value) return [[k, "Required"]];
      return MONEY.test(value) ? [] : [[k, "Use an amount like 49.90"]];
    }),
  );
}

/** The price typed into the car form when the model had none in the location's currency. */
export function toNewRate(v: Record<string, string>): ModelRate | null {
  return v.priceCurrency
    ? {
        currencyCode: v.priceCurrency,
        hourlyRate: v.hourlyRate ?? "",
        dailyRate: v.dailyRate ?? "",
      }
    : null;
}

export function validateCar(
  v: Record<string, string>,
  rules: Record<string, Rule[]>,
): Record<string, string> {
  return Object.assign(
    validate(v, rules),
    v.priceCurrency ? rateErrors(v, ["hourlyRate", "dailyRate"]) : {},
  );
}
