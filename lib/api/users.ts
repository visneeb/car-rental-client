import { hasAccessToken, http, refreshSession, unwrap } from "./client";
import type { ApiResponse, PublicUser, UpdateMeInput } from "./types";

export const users = {
  getMe: async () => {
    // After a reload the token is gone; restore it first instead of sending /me without one.
    if (!hasAccessToken()) return (await refreshSession()).user;
    return unwrap(http.get<ApiResponse<PublicUser>>("/users/me"));
  },

  updateMe: (body: UpdateMeInput) =>
    unwrap(http.patch<ApiResponse<PublicUser>>("/users/me", body)),
};
