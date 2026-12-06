import { http, unwrap } from "./client";
import type {
  AddOn,
  AddOnInputType,
  AddOnOffer,
  ApiResponse,
  CarAddOns,
} from "./types";

type AddOnFields = {
  name: string;
  description: string | null;
  inputType: AddOnInputType;
};

/** Add-on management; needs cars.manage. */
export const addOns = {
  list: () => unwrap(http.get<ApiResponse<AddOn[]>>("/admin/add-ons")),

  create: (body: AddOnFields & { code: string }) =>
    unwrap(http.post<ApiResponse<{ id: string }>>("/admin/add-ons", body)),

  update: (id: string, body: Partial<AddOnFields & { isActive: boolean }>) =>
    unwrap(
      http.patch<ApiResponse<{ id: string }>>(`/admin/add-ons/${id}`, body),
    ),

  forCar: (carId: string) =>
    unwrap(http.get<ApiResponse<CarAddOns>>(`/admin/cars/${carId}/add-ons`)),

  /** Adds the offer or changes it. */
  offer: (carId: string, addOnId: string, body: AddOnOffer) =>
    unwrap(
      http.put<ApiResponse<CarAddOns>>(
        `/admin/cars/${carId}/add-ons/${addOnId}`,
        body,
      ),
    ),

  withdraw: (carId: string, addOnId: string) =>
    unwrap(
      http.delete<ApiResponse<CarAddOns>>(
        `/admin/cars/${carId}/add-ons/${addOnId}`,
      ),
    ),
};
