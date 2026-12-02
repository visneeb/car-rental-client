import type { CreateCarInput } from "@/lib/api";

export const TRANSMISSIONS = [
  { value: "AUTOMATIC", label: "Automatic" },
  { value: "MANUAL", label: "Manual" },
];

export const FUEL_TYPES = ["PETROL", "DIESEL", "HYBRID", "ELECTRIC"].map(
  (v) => ({ value: v, label: v[0] + v.slice(1).toLowerCase() }),
);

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
