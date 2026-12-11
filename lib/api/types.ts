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

// A row of GET /admin/users.
export interface AdminUser {
  id: string;
  email: string;
  status: PublicUser["status"];
  roles: Role[];
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  changes: { before: object | null; after: object | null } | null;
  actor: { id: string; email: string } | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface BookingStatusChange {
  fromStatus: BookingStatus | null;
  toStatus: BookingStatus;
  reason: string | null;
  changedBy: { id: string; email: string } | null;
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

// Mirrors server/src/modules/roles/role.service.ts listRoles().
export interface RoleWithPermissions {
  name: string;
  description: string | null;
  permissions: string[];
}

// Mirrors toCarSummary() in server/src/modules/cars/car.service.ts (decimals may arrive as strings).
export interface PublicCar {
  id: string;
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
  features: string[];
  imageUrl: string | null;
  location: {
    name: string;
    city: string;
    timezone: string;
    country: { code: string; name: string };
  };
  rate: {
    currencyCode: string;
    hourlyRate: number | string;
    dailyRate: number | string;
  };
}

export type OptionPricingUnit = "PER_BOOKING" | "PER_DAY" | "PER_HOUR";

// GET /cars/:id
export interface PublicCarDetail extends PublicCar {
  description: string | null;
  // Upcoming times the car is taken (ISO).
  bookedPeriods: { pickupAt: string; returnAt: string }[];
  images: { url: string; altText: string | null }[];
  options: {
    carOptionId: string;
    name: string;
    description: string | null;
    pricingUnit: OptionPricingUnit;
    price: number | string;
    currencyCode: string;
    maxQuantity: number;
  }[];
}

// Times are ISO with an offset. Mirrors server booking.validation.ts.
export interface RentalInput {
  pickupAt: string;
  returnAt: string;
  options: { carOptionId: string; quantity: number }[];
}

export interface CreateBookingInput extends RentalInput {
  carId: string;
  customerNote?: string;
}

// POST /cars/:id/quote
export interface Quote {
  available: boolean;
  currencyCode: string;
  billedDays: number;
  billedHours: number;
  rentalAmount: string;
  totalAmount: string;
  options: { name: string; quantity: number; totalPrice: string }[];
}

// The customer's view of a booking (fields the UI uses).
export interface CustomerBooking {
  bookingNumber: string;
  pickupAt: string;
  returnAt: string;
  timezone: string;
  currencyCode: string;
  totalAmount: number | string;
}

// A row of GET /bookings: the signed-in customer's own (fields the UI uses).
export interface MyBooking extends CustomerBooking {
  id: string;
  actualReturnAt: string | null;
  lateFee: number | string | null;
  status: BookingStatus;
  car: { id: string; brand: string; model: string };
  pickupLocation: { name: string };
  returnLocation: { name: string };
  rejectionReason: string | null;
  cancellationReason: string | null;
}

// GET /admin/bookings/:id/late-fee
export interface LateFee {
  currencyCode: string;
  lateMinutes: number;
  suggestedFee: string;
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

export interface Country {
  code: string;
  name: string;
  currencyCode: string;
  defaultTimezone: string;
}

export type CreateCountryInput = Country;

// A country that has cars to rent, and the cities they are in.
export type Destination = Country & { cities: string[] };

export interface CreateLocationInput {
  countryCode: string;
  code: string;
  name: string;
  city: string;
  address: string;
  timezone: string;
  phone?: string;
}

// Price of a car model in one currency (decimals are sent and received as strings).
export interface ModelRate {
  currencyCode: string;
  hourlyRate: string;
  dailyRate: string;
}

// Mirrors createCarModelSchema in server/src/modules/cars/admin-car.validation.ts.
export interface CreateCarModelInput {
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  doors: number;
  luggageCapacity?: number;
  features?: string[];
  description?: string;
  imageUrl?: string;
  rates: ModelRate[];
}

// PATCH: missing = unchanged, null clears; `rates` adds or replaces the listed currencies.
export type UpdateCarModelInput = Partial<
  Omit<CreateCarModelInput, "description">
> & { description?: string | null };

// GET /admin/car-models: what identical cars share.
export interface CarModel {
  id: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  doors: number;
  luggageCapacity: number;
  features: string[];
  description: string | null;
  imageUrl: string | null;
  rates: ModelRate[];
}

// Mirrors createCarSchema in server/src/modules/cars/admin-car.validation.ts.
export interface CreateCarInput {
  modelId: string;
  locationId: string;
  licensePlate: string;
  color?: string;
  mileageKm?: number;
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
  modelId: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  licensePlate: string;
  color: string | null;
  status: CarStatus;
  deletedAt: string | null;
  imageUrl: string | null;
  location: { city: string } | null;
}

// One car for the edit form: GET /admin/cars/:id (its model's fields come with it).
export interface CarDetail {
  id: string;
  modelId: string;
  locationId: string;
  brand: string;
  model: string;
  year: number;
  color: string | null;
  licensePlate: string;
  mileageKm: number | null;
  status: CarStatus;
}

// PATCH /admin/cars/:id: missing = unchanged, null clears an optional field.
export type UpdateCarInput = Partial<
  Omit<CreateCarInput, "color" | "mileageKm">
> & {
  color?: string | null;
  mileageKm?: number | null;
};

export type BookingStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "NO_SHOW";

// A row of GET /admin/bookings (fields the UI uses; decimals may arrive as strings).
export interface AdminBooking {
  id: string;
  actualReturnAt: string | null;
  lateFee: number | string | null;
  lateFeeSuggested: number | string | null;
  bookingNumber: string;
  status: BookingStatus;
  car: { id: string; brand: string; model: string; licensePlate: string };
  customer: { name: string; email: string; phone: string | null };
  driverLicenseNumber: string | null;
  driverLicenseCountry: string | null;
  pickupLocation: { name: string };
  returnLocation: { name: string };
  pickupAt: string;
  returnAt: string;
  timezone: string;
  currencyCode: string;
  totalAmount: number | string;
  customerNote: string | null;
  rejectionReason: string | null;
  cancellationReason: string | null;
}

// GET /admin/reports/bookings. Amounts are per currency, never added together.
export interface CurrencyAmount {
  currencyCode: string;
  count: number;
  amount: string;
}

// Pick-up branch totals; `booked` and `amount` cover booked statuses only.
export interface LocationBookings {
  id: string;
  name: string;
  city: string;
  currencies: (CurrencyAmount & { booked: number; lost: number })[];
}

export interface BookingSummary {
  totalCount: number;
  bookedCount: number; // approved, in progress or completed
  bookedAmounts: CurrencyAmount[];
  byStatus: {
    status: BookingStatus;
    count: number;
    amounts: CurrencyAmount[];
  }[];
  // "YYYY-MM", oldest first. Per currency here, `amount` is the booked value only.
  byMonth: { month: string; count: number; amounts: CurrencyAmount[] }[];
  byLocation: LocationBookings[];
}

// Mirrors server/src/modules/add-ons.
export type AddOnInputType = "CHECKBOX" | "QUANTITY";

export interface AddOn {
  id: string;
  code: string;
  name: string;
  description: string | null;
  inputType: AddOnInputType;
  isActive: boolean;
}

export interface AddOnOffer {
  price: string;
  pricingUnit: OptionPricingUnit;
  maxQuantity: number;
}

// GET /admin/cars/:id/add-ons: every add-on; `offer` is null when this car doesn't have it.
export interface CarAddOns {
  currencyCode: string;
  addOns: (AddOn & { offer: AddOnOffer | null })[];
}

// Tables for guessing a visitor's currency.
export interface CurrencyRegions {
  currencyByRegion: Record<string, string>;
  regionByTimeZone: Record<string, string>;
}

// GET /exchange-rates: units of each currency per 1 EUR. For estimates only.
export interface ExchangeRates extends CurrencyRegions {
  date: string;
  rates: Record<string, number>;
}

/* Every endpoint wraps its payload as { data }. */
export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorBody {
  error: { code: string; message: string; details?: unknown };
}
