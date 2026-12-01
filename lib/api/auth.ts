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

  refresh: refreshSession,

  logout: () =>
    http
      .post("/auth/logout")
      .then(() => {})
      .finally(endSession),
};
