import { http, unwrap } from "./client";
import type { ApiResponse, RoleWithPermissions } from "./types";

// SUPER_ADMIN only on the server.
export const permissions = {
  /** Every permission key the server knows. */
  list: () => unwrap(http.get<ApiResponse<string[]>>("/admin/permissions")),

  listRoles: () =>
    unwrap(http.get<ApiResponse<RoleWithPermissions[]>>("/admin/roles")),

  /** Replaces the role's whole permission set. */
  setRolePermissions: (roleName: string, keys: string[]) =>
    unwrap(
      http.put<ApiResponse<RoleWithPermissions>>(
        `/admin/roles/${encodeURIComponent(roleName)}/permissions`,
        { permissions: keys },
      ),
    ),
};
