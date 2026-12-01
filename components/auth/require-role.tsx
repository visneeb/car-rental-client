"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import type { PublicUser } from "@/lib/api";
import { useUser } from "@/providers/user-context";

// UI gate only: the API must still reject these users on its own endpoints.
export function RequireRole({
  allow,
  redirectTo,
  children,
}: {
  allow: (user: PublicUser) => boolean;
  redirectTo: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const allowed = allow(useUser());

  useEffect(() => {
    if (!allowed) router.replace(redirectTo);
  }, [allowed, redirectTo, router]);

  return allowed ? children : null;
}
