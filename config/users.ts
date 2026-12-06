import type { PublicUser } from "@/lib/api";

export const USER_STATUS_LABELS: Record<PublicUser["status"], string> = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  SUSPENDED: "Suspended",
};

// Badge colors, light and dark. Whole class names, so Tailwind can find them.
export const USER_STATUS_COLORS: Record<PublicUser["status"], string> = {
  ACTIVE: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  INACTIVE: "bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
  SUSPENDED: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};
