import type { Page } from "@/lib/paging";
import { http, unwrap } from "./client";
import type {
  AdminBooking,
  ApiResponse,
  BookingStatus,
  BookingStatusChange,
  BookingSummary,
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

  /** Totals for pick-ups in [from, to); needs reports.view. */
  summary: (params: { from?: string; to?: string }) =>
    unwrap(
      http.get<ApiResponse<BookingSummary>>("/admin/reports/bookings", {
        params,
      }),
    ),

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
