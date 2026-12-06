import {
  EXACT_MATCH_PATHS,
  NAV_LINKS,
  type NavLink,
} from "@/config/navigation";
import { ROUTES } from "@/config/routes";
import type { PublicUser, Role } from "@/lib/api";
import { isAdmin } from "@/lib/roles";

/** Links for a set of roles, without repeat hrefs (roles can share links). */
export const linksForRoles = (roles: Role[]): NavLink[] => [
  ...new Map(
    roles.flatMap((role) => NAV_LINKS[role] ?? []).map((l) => [l.href, l]),
  ).values(),
];

export const isActiveLink = (href: string, pathname: string) =>
  EXACT_MATCH_PATHS.includes(href)
    ? pathname === href
    : pathname.startsWith(href);

/** Back to the car being booked if the login link asked for it, else the user's home. */
export const afterSignIn = (user: PublicUser, search: string) => {
  const next = new URLSearchParams(search).get("next");
  // Only car pages, so a crafted link can't send people to another site.
  return next && /^\/cars\/[\w-]+$/.test(next) ? next : homeFor(user);
};

/** Where a user lands after signing in, and where the logo takes them. */
export const homeFor = (user: PublicUser) =>
  isAdmin(user) ? ROUTES.admin.dashboard : ROUTES.home;
