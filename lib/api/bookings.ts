import type { Page } from "@/lib/paging";
import { http, unwrap } from "./client";
import type {
  AdminBooking,
  ApiResponse,
  BookingStatus,
  BookingStatusChange,
  CreateBookingInput,
  CustomerBooking,
} from "./types";

export const bookings = {
  /** Books for the signed-in user. */
  create: (body: CreateBookingInput) =>
    unwrap(http.post<ApiResponse<CustomerBooking>>("/bookings", body)),

  /** One page, newest first; needs bookings.manage. */
  adminList: async (params: {
    status?: BookingStatus;
    userId?: string;
    page: number;
    pageSize: number;
  }) =>
    (await http.get<Page<AdminBooking>>("/admin/bookings", { params })).data,

  /** Who changed the status and when, oldest first. */
  adminHistory: async (id: string) =>
    (
      await unwrap(
        http.get<ApiResponse<{ statusHistory: BookingStatusChange[] }>>(
          `/admin/bookings/${id}`,
        ),
      )
    ).statusHistory,

  /** Rejecting and cancelling need a reason. The server enforces which changes are allowed. */
  setStatus: (id: string, status: BookingStatus, reason?: string) =>
    unwrap(
      http.patch<ApiResponse<AdminBooking>>(`/admin/bookings/${id}/status`, {
        status,
        reason,
      }),
    ),
};
