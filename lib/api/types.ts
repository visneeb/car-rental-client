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

// Mirrors toCarSummary() in server/src/modules/cars/car.service.ts (fields the UI uses).
export interface CarSummary {
  id: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  imageUrl: string | null;
  location: { city: string };
  // Decimals may arrive as strings.
  rate: { currencyCode: string; dailyRate: number | string };
}

// The parts of a JSON Schema object that lib/validate.ts reads.
export interface JsonSchema {
  required?: string[];
  properties?: Record<
    string,
    {
      type?: string;
      minimum?: number;
      maximum?: number;
      maxLength?: number;
      pattern?: string;
      format?: string;
    }
  >;
}

export interface LocationSummary {
  id: string;
  name: string;
  city: string;
  country: { code: string; name: string };
}

// Mirrors createCarSchema in server/src/modules/cars/admin-car.validation.ts.
export interface CreateCarInput {
  locationId: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  doors: number;
  luggageCapacity?: number;
  color?: string;
  licensePlate: string;
  mileageKm?: number;
  features?: string[];
  description?: string;
  imageUrl?: string;
  hourlyRate: string;
  dailyRate: string;
}

/* Every endpoint wraps its payload as { data }. */
export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorBody {
  error: { code: string; message: string; details?: unknown };
}
