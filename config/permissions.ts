// Display names for keys the server sends; unknown keys fall back to the raw key.
export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super admin",
  ADMIN: "Admin",
  CUSTOMER: "Customer",
};

// Mirrors server/src/modules/roles/role.types.ts PERMISSIONS.
export const PERMISSION_LABELS: Record<string, string> = {
  "cars.manage": "Manage cars",
  "locations.manage": "Manage locations",
  "pricing.manage": "Manage pricing",
  "bookings.manage": "Manage bookings",
  "users.manage": "Manage users",
  "reports.view": "View reports",
};

/** SUPER_ADMIN always has every permission; the server refuses to edit it. */
export const LOCKED_ROLE = "SUPER_ADMIN";

/** Open to public sign-up, so the server refuses to give it permissions. */
export const NO_PERMISSION_ROLE = "CUSTOMER";
