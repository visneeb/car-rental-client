import type { AdminCarSummary, CarModel } from "@/lib/api";

const statusOf = (c: AdminCarSummary) => (c.deletedAt ? "DELETED" : c.status);

/** Models with the cars that pass the search and filters; deleted cars only when "DELETED" is picked. */
export function groupCars(
  models: CarModel[],
  cars: AdminCarSummary[],
  {
    query,
    categories,
    statuses,
  }: { query: string; categories: string[]; statuses: string[] },
) {
  const q = query.trim().toLowerCase();
  return models
    .filter((m) => categories.length === 0 || categories.includes(m.category))
    .map((model) => {
      const name = `${model.brand} ${model.model}`;
      const own = cars.filter((c) => c.modelId === model.id);
      return {
        model,
        fleet: own.filter((c) => !c.deletedAt),
        shown: own.filter(
          (c) =>
            (statuses.length === 0
              ? !c.deletedAt
              : statuses.includes(statusOf(c))) &&
            `${name} ${c.licensePlate}`.toLowerCase().includes(q),
        ),
        nameMatches: statuses.length === 0 && name.toLowerCase().includes(q),
      };
    })
    .filter((g) => g.shown.length > 0 || g.nameMatches);
}
