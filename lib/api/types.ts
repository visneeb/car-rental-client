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

export type CarStatus = "AVAILABLE" | "MAINTENANCE" | "RETIRED";

// GET /cars/options
export interface CarOptionLists {
  categories: string[];
  transmissions: string[];
  fuelTypes: string[];
  statuses: CarStatus[];
}

// A row of GET /admin/cars: every car, including unrentable and (optionally) deleted ones.
export interface AdminCarSummary {
  id: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  licensePlate: string;
  status: CarStatus;
  deletedAt: string | null;
  imageUrl: string | null;
  location: { city: string } | null;
}

// Fits both lists: the public one has a rate, the admin one has plate, status and deletedAt.
export type CarCardData = Pick<
  CarSummary,
  | "id"
  | "brand"
  | "model"
  | "year"
  | "category"
  | "transmission"
  | "fuelType"
  | "seats"
  | "imageUrl"
> & { location: { city: string } | null } & Partial<
    Pick<CarSummary, "rate"> &
      Pick<AdminCarSummary, "licensePlate" | "status" | "deletedAt">
  >;

// One car for the edit form: GET /admin/cars/:id (decimals arrive as strings).
export interface CarDetail {
  id: string;
  locationId: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  doors: number;
  luggageCapacity: number;
  color: string | null;
  licensePlate: string;
  mileageKm: number | null;
  features: string[];
  description: string | null;
  status: CarStatus;
  imageUrl: string | null;
  rate: { currencyCode: string; hourlyRate: string; dailyRate: string } | null;
}

// PATCH /admin/cars/:id: missing = unchanged, null clears an optional field.
export type UpdateCarInput = Partial<
  Omit<CreateCarInput, "color" | "mileageKm" | "description">
> & {
  color?: string | null;
  mileageKm?: number | null;
  description?: string | null;
};

/* Every endpoint wraps its payload as { data }. */
export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorBody {
  error: { code: string; message: string; details?: unknown };
}
