import {
  endSession,
  http,
  refreshSession,
  startSession,
  unwrap,
} from "./client";
import type {
  ApiResponse,
  CreateBookingInput,
  CustomerBooking,
  LoginInput,
  RegisterInput,
  Session,
} from "./types";

export const auth = {
  register: (body: RegisterInput) =>
    unwrap(http.post<ApiResponse<Session>>("/auth/register", body)).then(
      startSession,
    ),

  /** A new customer's first booking: the server saves both or neither. */
  registerAndBook: (account: RegisterInput, booking: CreateBookingInput) =>
    unwrap(
      http.post<ApiResponse<Session & { booking: CustomerBooking }>>(
        "/auth/register-and-book",
        { account, booking },
      ),
    ).then((session) => ({
      user: startSession(session),
      booking: session.booking,
    })),

  login: (body: LoginInput) =>
    unwrap(http.post<ApiResponse<Session>>("/auth/login", body)).then(
      startSession,
    ),

  /** Signs out every other session; this one continues with new tokens. */
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    unwrap(http.post<ApiResponse<Session>>("/auth/change-password", body)).then(
      startSession,
    ),

  refresh: refreshSession,

  logout: () =>
    http
      .post("/auth/logout")
      .then(() => {})
      .finally(endSession),
};
