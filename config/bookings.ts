import type {
  AddOnInputType,
  BookingStatus,
  OptionPricingUnit,
} from "@/lib/api";

export const OPTION_UNIT_LABELS: Record<OptionPricingUnit, string> = {
  PER_BOOKING: "per booking",
  PER_DAY: "per day",
  PER_HOUR: "per hour",
};

// Mirrors server/src/modules/bookings/booking.types.ts BOOKING_STATUSES.
export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  NO_SHOW: "No-show",
};

// Badge colors, light and dark. The label is always shown too, so color is never the only cue.
// Whole class names, so Tailwind can find them.
export const BOOKING_STATUS_COLORS: Record<BookingStatus, string> = {
  PENDING: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
  APPROVED: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  IN_PROGRESS:
    "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  COMPLETED:
    "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  CANCELLED: "bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
  NO_SHOW: "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300",
};

export const ADD_ON_INPUT_TYPE_LABELS: Record<AddOnInputType, string> = {
  CHECKBOX: "Yes or no",
  QUANTITY: "A quantity",
};
