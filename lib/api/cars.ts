import { http, unwrap } from "./client";
import type {
  ApiResponse,
  CarSummary,
  CreateCarInput,
  JsonSchema,
  LocationSummary,
} from "./types";

export const cars = {
  /** Category enum values, e.g. "SUV"; the server owns the list. */
  categories: () => unwrap(http.get<ApiResponse<string[]>>("/cars/categories")),

  /** Rentable cars, first page only (pageSize max 100); paging is not wired up yet. */
  list: () =>
    unwrap(
      http.get<ApiResponse<CarSummary[]>>("/cars", {
        params: { pageSize: 100 },
      }),
    ),

  /** JSON Schema of the create-car body; the server's limits, for form validation. */
  createSchema: () =>
    unwrap(http.get<ApiResponse<JsonSchema>>("/admin/cars/schema")),

  /** Uploads a JPEG/PNG/WebP (max 5 MB) and returns its public URL, to pass as `imageUrl`. */
  uploadImage: async (file: File) =>
    (
      await unwrap(
        http.post<ApiResponse<{ url: string }>>("/admin/cars/images", file, {
          headers: { "Content-Type": file.type },
        }),
      )
    ).url,

  /** Needs the cars.manage permission. */
  create: (body: CreateCarInput) =>
    unwrap(http.post<ApiResponse<{ id: string }>>("/admin/cars", body)),
};

export const locations = {
  list: () => unwrap(http.get<ApiResponse<LocationSummary[]>>("/locations")),
};
