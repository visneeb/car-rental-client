"use client";

import { RequireRole } from "@/components/auth/require-role";
import { ROUTES } from "@/config/routes";
import { isAdmin } from "@/lib/roles";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <RequireRole allow={isAdmin} redirectTo={ROUTES.home}>
      {children}
    </RequireRole>
  );
}
