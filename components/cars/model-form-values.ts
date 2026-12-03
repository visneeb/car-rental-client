import { rateErrors } from "@/components/cars/car-form";
import type {
  CarModel,
  CreateCarModelInput,
  UpdateCarModelInput,
} from "@/lib/api";
import { validate, type Rule } from "@/lib/validate";

// Price inputs are named per currency: "hourlyRate.THB", "dailyRate.THB".
const rateKeys = (currency: string) => [
  `hourlyRate.${currency}`,
  `dailyRate.${currency}`,
];

export function toModelInput(
  v: Record<string, string>,
  currencies: string[],
): CreateCarModelInput {
  return {
    brand: v.brand ?? "",
    model: v.model ?? "",
    year: Number(v.year),
    category: v.category ?? "",
    transmission: v.transmission ?? "",
    fuelType: v.fuelType ?? "",
    seats: Number(v.seats),
    doors: Number(v.doors),
    luggageCapacity:
      v.luggageCapacity === undefined ? undefined : Number(v.luggageCapacity),
    features: v.features
      ?.split(",")
      .map((f) => f.trim())
      .filter(Boolean),
    description: v.description,
    imageUrl: v.imageUrl,
    rates: currencies
      .filter((c) => rateKeys(c).some((k) => v[k]))
      .map((c) => ({
        currencyCode: c,
        hourlyRate: v[`hourlyRate.${c}`] ?? "",
        dailyRate: v[`dailyRate.${c}`] ?? "",
      })),
  };
}

export function toModelUpdate(
  v: Record<string, string>,
  currencies: string[],
): UpdateCarModelInput {
  const input = toModelInput(v, currencies);
  return {
    ...input,
    luggageCapacity: input.luggageCapacity ?? 0,
    features: input.features ?? [],
    description: v.description ?? null,
  };
}

export function modelToFormValues(m: CarModel): Record<string, string> {
  const { rates, features, ...rest } = m;
  return Object.fromEntries(
    [
      ...Object.entries({ ...rest, features: features.join(", ") }),
      ...rates.flatMap((r) => [
        [`hourlyRate.${r.currencyCode}`, r.hourlyRate],
        [`dailyRate.${r.currencyCode}`, r.dailyRate],
      ]),
    ]
      .filter(([, v]) => v !== null && v !== undefined)
      .map(([k, v]) => [k, String(v)]),
  );
}

/** Every currency shown needs both prices, and at least one must be shown. */
export function validateModel(
  v: Record<string, string>,
  rules: Record<string, Rule[]>,
  currencies: string[],
): Record<string, string> {
  // "rates" is checked here: the form has one input pair per currency instead.
  const fieldRules = Object.fromEntries(
    Object.entries(rules).filter(([name]) => name !== "rates"),
  );
  return Object.assign(
    validate(v, fieldRules),
    currencies.length === 0 ? { addCurrency: "Add at least one price" } : {},
    ...currencies.map((c) => rateErrors(v, rateKeys(c))),
  );
}
