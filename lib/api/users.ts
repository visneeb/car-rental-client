import { hasAccessToken, http, refreshSession, unwrap } from "./client";
import type { Page } from "@/lib/paging";
import type {
  AdminUser,
  ApiResponse,
  PublicUser,
  Role,
  UpdateMeInput,
} from "./types";

export const users = {
  getMe: async () => {
    // After a reload the token is gone; restore it first instead of sending /me without one.
    if (!hasAccessToken()) return (await refreshSession()).user;
    return unwrap(http.get<ApiResponse<PublicUser>>("/users/me"));
  },

  updateMe: (body: UpdateMeInput) =>
    unwrap(http.patch<ApiResponse<PublicUser>>("/users/me", body)),

  /** One page, newest first; needs users.manage. */
  adminList: async (params: {
    q?: string;
    status?: PublicUser["status"];
    role?: Role;
    page: number;
    pageSize: number;
  }) => (await http.get<Page<AdminUser>>("/admin/users", { params })).data,

  /** Needs users.manage. */
  adminGet: (id: string) =>
    unwrap(http.get<ApiResponse<AdminUser>>(`/admin/users/${id}`)),

  setStatus: (id: string, status: PublicUser["status"]) =>
    unwrap(
      http.patch<ApiResponse<AdminUser>>(`/admin/users/${id}/status`, {
        status,
      }),
    ),

  /** Super admin only. */
  remove: async (id: string) => {
    await http.delete(`/admin/users/${id}`);
  },

  /** Super admin only. */
  setAdmin: (id: string, isAdmin: boolean) =>
    unwrap(
      http.put<ApiResponse<AdminUser>>(`/admin/users/${id}/admin`, { isAdmin }),
    ),
};
