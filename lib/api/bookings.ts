import type { Page } from "@/lib/paging";
import { http, unwrap } from "./client";
import type { AdminBooking, ApiResponse, BookingStatus } from "./types";

export const bookings = {
  /** One page, newest first; needs bookings.manage. */
  adminList: async (params: {
    status?: BookingStatus;
    page: number;
    pageSize: number;
  }) =>
    (await http.get<Page<AdminBooking>>("/admin/bookings", { params })).data,

  /** Rejecting and cancelling need a reason. The server enforces which changes are allowed. */
  setStatus: (id: string, status: BookingStatus, reason?: string) =>
    unwrap(
      http.patch<ApiResponse<AdminBooking>>(`/admin/bookings/${id}/status`, {
        status,
        reason,
      }),
    ),
};
