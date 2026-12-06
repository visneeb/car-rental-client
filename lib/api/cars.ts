import type { Page } from "@/lib/paging";
import { http, unwrap } from "./client";
import type {
  AdminCarSummary,
  ApiResponse,
  CarDetail,
  CarModel,
  CarOptionLists,
  CarStatus,
  Country,
  CreateCarModelInput,
  CreateCarInput,
  CreateCountryInput,
  CreateLocationInput,
  Destination,
  JsonSchema,
  LocationSummary,
  PublicCar,
  PublicCarDetail,
  Quote,
  RentalInput,
  UpdateCarInput,
  UpdateCarModelInput,
} from "./types";

export const cars = {
  /** Enum values for every choice list, e.g. "SUV"; the server owns them. */
  options: () => unwrap(http.get<ApiResponse<CarOptionLists>>("/cars/options")),

  /** One page of cars that can be rented; public. */
  list: async (params: {
    country?: string;
    city?: string;
    page: number;
    pageSize: number;
  }) => (await http.get<Page<PublicCar>>("/cars", { params })).data,

  /** A rentable car with its add-ons; public. */
  detail: (id: string) =>
    unwrap(http.get<ApiResponse<PublicCarDetail>>(`/cars/${id}`)),

  /** Prices a rental and says whether the car is free; stores nothing. */
  quote: (id: string, body: RentalInput) =>
    unwrap(http.post<ApiResponse<Quote>>(`/cars/${id}/quote`, body)),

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

  /* Every car for admins, deleted ones included. First page only (pageSize max 100). */
  // shortcut: the grouped list counts only these 100; load further pages when the fleet outgrows it.
  adminList: () =>
    unwrap(
      http.get<ApiResponse<AdminCarSummary[]>>("/admin/cars", {
        params: { pageSize: 100, includeDeleted: true },
      }),
    ),

  get: (id: string) =>
    unwrap(http.get<ApiResponse<CarDetail>>(`/admin/cars/${id}`)),

  update: (id: string, body: UpdateCarInput) =>
    unwrap(http.patch<ApiResponse<{ id: string }>>(`/admin/cars/${id}`, body)),

  setStatus: (id: string, status: CarStatus) =>
    unwrap(
      http.patch<ApiResponse<{ id: string; status: CarStatus }>>(
        `/admin/cars/${id}/status`,
        { status },
      ),
    ),

  /* Soft delete; the server refuses while the car has active or upcoming bookings. */
  remove: async (id: string) => {
    await http.delete(`/admin/cars/${id}`);
  },

  /* Needs the cars.manage permission. */
  create: (body: CreateCarInput) =>
    unwrap(http.post<ApiResponse<{ id: string }>>("/admin/cars", body)),
};

export const carModels = {
  list: () => unwrap(http.get<ApiResponse<CarModel[]>>("/admin/car-models")),

  get: (id: string) =>
    unwrap(http.get<ApiResponse<CarModel>>(`/admin/car-models/${id}`)),

  createSchema: () =>
    unwrap(http.get<ApiResponse<JsonSchema>>("/admin/car-models/schema")),

  create: (body: CreateCarModelInput) =>
    unwrap(http.post<ApiResponse<{ id: string }>>("/admin/car-models", body)),

  /** Changes every car of this model. */
  update: (id: string, body: UpdateCarModelInput) =>
    unwrap(
      http.patch<ApiResponse<{ id: string }>>(`/admin/car-models/${id}`, body),
    ),
};

export const countries = {
  list: () => unwrap(http.get<ApiResponse<Country[]>>("/countries")),

  /** Only countries that have a car a customer can rent. */
  destinations: () =>
    unwrap(
      http.get<ApiResponse<Destination[]>>("/countries", {
        params: { hasCars: true },
      }),
    ),

  /* Needs the locations.manage permission. */
  create: (body: CreateCountryInput) =>
    unwrap(http.post<ApiResponse<{ id: string }>>("/admin/countries", body)),
};

export const locations = {
  list: () => unwrap(http.get<ApiResponse<LocationSummary[]>>("/locations")),

  /* Needs the locations.manage permission. */
  create: (body: CreateLocationInput) =>
    unwrap(http.post<ApiResponse<{ id: string }>>("/admin/locations", body)),
};
