import {
  endSession,
  http,
  refreshSession,
  startSession,
  unwrap,
} from "./client";
import type { ApiResponse, LoginInput, RegisterInput, Session } from "./types";

export const auth = {
  register: (body: RegisterInput) =>
    unwrap(http.post<ApiResponse<Session>>("/auth/register", body)).then(
      startSession,
    ),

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
