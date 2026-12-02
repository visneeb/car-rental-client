"use client";

import { CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import {
  RolePermissionsCard,
  RolePermissionsCardSkeleton,
} from "@/components/admin/role-permissions-card";
import { RequireRole } from "@/components/auth/require-role";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { errorMessage, permissions, type RoleWithPermissions } from "@/lib/api";
import { isSuperAdmin } from "@/lib/roles";

// The permissions API is SUPER_ADMIN only, so plain admins are sent back to the dashboard.
export default function RolesPage() {
  return (
    <RequireRole allow={isSuperAdmin} redirectTo={ROUTES.admin.dashboard}>
      <RolesManager />
    </RequireRole>
  );
}

const gridClass = "mt-8 grid grid-cols-1 gap-4 md:grid-cols-2";

function RolesManager() {
  const [data, setData] = useState<{
    keys: string[];
    roles: RoleWithPermissions[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0); // bumped by Retry to reload

  useEffect(() => {
    Promise.all([permissions.list(), permissions.listRoles()])
      .then(([keys, roles]) => setData({ keys, roles }))
      .catch((err) => setError(errorMessage(err)));
  }, [attempt]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">
        Roles & permissions
      </h1>
      <p className="mt-1 text-muted-foreground">
        Choose what each role is allowed to do. Changes apply on save.
      </p>

      {error ? (
        <Alert variant="destructive" className="mt-8">
          <CircleAlert aria-hidden />
          <AlertDescription className="flex items-center justify-between gap-4">
            {error}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setError(null);
                setAttempt((a) => a + 1);
              }}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : !data ? (
        <div role="status" aria-label="Loading roles" className={gridClass}>
          {/* One per seeded role: SUPER_ADMIN, ADMIN, CUSTOMER */}
          {Array.from({ length: 3 }, (_, i) => (
            <RolePermissionsCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className={gridClass}>
          {data.roles.map((role) => (
            <RolePermissionsCard
              key={role.name}
              role={role}
              permissionKeys={data.keys}
            />
          ))}
        </div>
      )}
    </main>
  );
}
