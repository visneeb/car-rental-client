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
  LateFee,
  MyBooking,
} from "./types";

export const bookings = {
  /** Books for the signed-in user. */
  create: (body: CreateBookingInput) =>
    unwrap(http.post<ApiResponse<CustomerBooking>>("/bookings", body)),

  /** The signed-in user's own bookings, newest first. */
  mine: async (params: { page: number; pageSize: number }) =>
    (await http.get<Page<MyBooking>>("/bookings", { params })).data,

  /** Cancels the signed-in user's own booking; the server refuses after pick-up. */
  cancel: (id: string) =>
    unwrap(
      http.patch<ApiResponse<MyBooking>>(`/bookings/${id}/status`, {
        status: "CANCELLED",
      }),
    ),

  /** One page, newest first; needs bookings.manage. */
  adminList: async (params: {
    status?: BookingStatus;
    userId?: string;
    /** Only cars still out after their return time. */
    lateReturn?: boolean;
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

  /** What completing with this return time would suggest charging. */
  lateFee: (id: string, returnedAt: string) =>
    unwrap(
      http.get<ApiResponse<LateFee>>(`/admin/bookings/${id}/late-fee`, {
        params: { returnedAt },
      }),
    ),

  /** Closes a rental. A reason is needed if the fee differs from the suggestion. */
  complete: (
    id: string,
    body: { returnedAt: string; lateFee?: string; reason?: string },
  ) =>
    unwrap(
      http.patch<ApiResponse<AdminBooking>>(`/admin/bookings/${id}/status`, {
        status: "COMPLETED",
        ...body,
      }),
    ),

  /** Rejecting and cancelling need a reason. The server enforces which changes are allowed. */
  setStatus: (id: string, status: BookingStatus, reason?: string) =>
    unwrap(
      http.patch<ApiResponse<AdminBooking>>(`/admin/bookings/${id}/status`, {
        status,
        reason,
      }),
    ),
};
