// Request/response shapes. Mirrors server/src/modules/*/ *.types.ts (dates arrive as ISO strings).

export type Role = "SUPER_ADMIN" | "ADMIN" | "CUSTOMER";

export interface PublicUser {
  id: string;
  email: string;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  roles: Role[];
  profile: {
    firstName: string;
    lastName: string;
    phone: string | null;
    dateOfBirth: string | null;
    address: string | null;
    profileImage: string | null;
  } | null;
  createdAt: string;
}

export interface Session {
  accessToken: string;
  user: PublicUser;
}

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export type UpdateMeInput = Partial<{
  firstName: string;
  lastName: string;
  phone: string | null;
  dateOfBirth: string | null;
  address: string | null;
}>;

// Mirrors server/src/modules/permissions/permission.service.ts listRoles().
export interface RoleWithPermissions {
  name: string;
  description: string | null;
  permissions: string[];
}

/* Every endpoint wraps its payload as { data }. */
export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorBody {
  error: { code: string; message: string; details?: unknown };
}
