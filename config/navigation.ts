import type { Role } from "@/lib/api";
import { ROUTES } from "./routes";

export interface NavLink {
  href: string;
  label: string;
}

const adminLinks: NavLink[] = [
  { href: ROUTES.admin.dashboard, label: "Dashboard" },
  { href: ROUTES.admin.cars, label: "Cars" },
  { href: ROUTES.admin.bookings, label: "Bookings" },
  { href: ROUTES.admin.addOns, label: "Add-ons" },
  { href: ROUTES.admin.users, label: "Users" },
  { href: ROUTES.admin.reports, label: "Reports" },
  { href: ROUTES.profile, label: "Profile" },
];

const customerLinks: NavLink[] = [
  { href: ROUTES.home, label: "Browse" },
  { href: ROUTES.bookings, label: "My bookings" },
  { href: ROUTES.profile, label: "Profile" },
];

export const GUEST_LINKS: NavLink[] = [{ href: ROUTES.home, label: "Browse" }];

// Nav links per role; a user with several roles sees all of their links.
export const NAV_LINKS: Record<Role, NavLink[]> = {
  SUPER_ADMIN: adminLinks,
  ADMIN: adminLinks,
  CUSTOMER: customerLinks,
};

// These paths are prefixes of every other link in their list, so they only match exactly.
export const EXACT_MATCH_PATHS: readonly string[] = [
  ROUTES.home,
  ROUTES.admin.dashboard,
];
