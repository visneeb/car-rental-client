import type { AdminUser } from "@/lib/api";

/** Full name, or the email for an account without a profile. */
export const userName = (u: AdminUser) =>
  [u.firstName, u.lastName].filter(Boolean).join(" ") || u.email;
