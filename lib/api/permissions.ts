import { http, unwrap } from "./client";
import type { ApiResponse, RoleWithPermissions } from "./types";

// SUPER_ADMIN only on the server.
export const permissions = {
  /** Every permission key the server knows. */
  list: () => unwrap(http.get<ApiResponse<string[]>>("/permissions")),

  listRoles: () =>
    unwrap(http.get<ApiResponse<RoleWithPermissions[]>>("/permissions/roles")),

  /** Replaces the role's whole permission set. */
  setRolePermissions: (roleName: string, keys: string[]) =>
    unwrap(
      http.put<ApiResponse<RoleWithPermissions>>(
        `/permissions/roles/${encodeURIComponent(roleName)}`,
        { permissions: keys },
      ),
    ),
};
