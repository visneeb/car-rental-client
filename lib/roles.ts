import type { PublicUser } from "@/lib/api";

export const isAdmin = (user: PublicUser) =>
  user.roles.some((r) => r === "ADMIN" || r === "SUPER_ADMIN");

export const isSuperAdmin = (user: PublicUser) =>
  user.roles.includes("SUPER_ADMIN");
