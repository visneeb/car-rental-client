import type { CarDetail, CreateCarInput, UpdateCarInput } from "@/lib/api";

/* Form values are all strings; the server wants numbers and a features list. */
export function toCreateCarInput(v: Record<string, string>): CreateCarInput {
  const num = (k: string) => (v[k] === undefined ? undefined : Number(v[k]));
  return {
    locationId: v.locationId ?? "",
    brand: v.brand ?? "",
    model: v.model ?? "",
    year: Number(v.year),
    category: v.category ?? "",
    transmission: v.transmission ?? "",
    fuelType: v.fuelType ?? "",
    seats: Number(v.seats),
    doors: Number(v.doors),
    luggageCapacity: num("luggageCapacity"),
    color: v.color,
    licensePlate: v.licensePlate ?? "",
    mileageKm: num("mileageKm"),
    features: v.features
      ?.split(",")
      .map((f) => f.trim())
      .filter(Boolean),
    description: v.description,
    imageUrl: v.imageUrl,
    hourlyRate: v.hourlyRate ?? "",
    dailyRate: v.dailyRate ?? "",
  };
}

export function toUpdateCarInput(v: Record<string, string>): UpdateCarInput {
  const create = toCreateCarInput(v);
  return {
    ...create,
    luggageCapacity: create.luggageCapacity ?? 0,
    features: create.features ?? [],
    color: v.color ?? null,
    mileageKm: create.mileageKm ?? null,
    description: v.description ?? null,
  };
}

/** Existing car as the form's string values, for the inputs' default values. */
export function carToFormValues(car: CarDetail): Record<string, string> {
  return Object.fromEntries(
    Object.entries({
      ...car,
      features: car.features.join(", "),
      hourlyRate: car.rate?.hourlyRate,
      dailyRate: car.rate?.dailyRate,
    })
      .filter(([, v]) => v !== null && v !== undefined)
      .map(([k, v]) => [k, String(v)]),
  );
}
