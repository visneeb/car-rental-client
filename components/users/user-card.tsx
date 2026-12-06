"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { FormError } from "@/components/form/form-error";
import { ConfirmModal } from "@/components/shared/confirm-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROLE_LABELS } from "@/config/permissions";
import { ROUTES } from "@/config/routes";
import { USER_STATUS_COLORS, USER_STATUS_LABELS } from "@/config/users";
import { errorMessage, users, type AdminUser } from "@/lib/api";
import { isSuperAdmin } from "@/lib/roles";
import { userName } from "@/lib/users";
import { useUser } from "@/providers/user-context";

const date = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(
    new Date(iso),
  );

/** One account, with the changes the signed-in staff member may make to it. */
export function UserCard({
  user: u,
  onChanged,
  onDeleted,
}: {
  user: AdminUser;
  onChanged: (updated: AdminUser) => void;
  onDeleted: (id: string) => void;
}) {
  const me = useUser();
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const name = userName(u);
  const isAdmin = u.roles.includes("ADMIN");

  // Mirrors server/src/modules/users/admin-user.rules.ts, which enforces it.
  const locked =
    u.id === me.id
      ? "This is your account."
      : u.roles.includes("SUPER_ADMIN")
        ? "Super admin accounts cannot be changed."
        : isAdmin && !isSuperAdmin(me)
          ? "Only a super admin can change an admin account."
          : null;

  async function change(save: () => Promise<AdminUser>, done: string) {
    setSaving(true);
    setProblem(null);
    try {
      onChanged(await save());
      toast.success(`${name}: ${done}`);
    } catch (e) {
      setProblem(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setSaving(true);
    setProblem(null);
    try {
      await users.remove(u.id);
      toast.success(`${name}: deleted`);
      onDeleted(u.id);
    } catch (e) {
      setProblem(errorMessage(e));
      setSaving(false);
    }
  }

  const action = (
    label: string,
    save: () => Promise<AdminUser>,
    done: string,
    variant: "default" | "outline" = "outline",
  ) => (
    <ConfirmModal
      title={`${label}: ${name}?`}
      confirmLabel={label}
      onConfirm={() => change(save, done)}
      trigger={
        <Button variant={variant} disabled={saving}>
          {label}
        </Button>
      }
    />
  );

  return (
    <Card className="gap-3 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge className={USER_STATUS_COLORS[u.status]}>
          {USER_STATUS_LABELS[u.status]}
        </Badge>
        {u.roles.map((r) => (
          <Badge key={r} variant="outline">
            {ROLE_LABELS[r] ?? r}
          </Badge>
        ))}
      </div>

      <div className="space-y-1">
        <h2 className="text-lg font-semibold wrap-break-word">{name}</h2>
        <p className="text-sm wrap-break-word">
          {[u.email, u.phone].filter(Boolean).join(" · ")}
        </p>
        <p className="text-sm text-muted-foreground">
          Joined {date(u.createdAt)} ·{" "}
          {u.lastLoginAt
            ? `Last sign-in ${date(u.lastLoginAt)}`
            : "Never signed in"}
        </p>
      </div>

      <FormError error={problem} />

      <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-3">
        <Button asChild variant="ghost">
          <Link href={ROUTES.admin.userLog(u.id)}>View log</Link>
        </Button>
        {locked ? (
          <p className="mr-auto text-sm text-muted-foreground">{locked}</p>
        ) : (
          <>
            {isSuperAdmin(me) && (
              <ConfirmModal
                title={`Delete ${name}?`}
                description="This cannot be undone in the app."
                confirmLabel="Delete"
                destructive
                onConfirm={remove}
                trigger={
                  <Button
                    variant="destructive"
                    className="mr-auto"
                    disabled={saving}
                  >
                    Delete
                  </Button>
                }
              />
            )}
            {isSuperAdmin(me) &&
              action(
                isAdmin ? "Remove admin" : "Make admin",
                () => users.setAdmin(u.id, !isAdmin),
                isAdmin ? "no longer an admin" : "now an admin",
              )}
            {u.status === "ACTIVE" ? (
              <>
                {action(
                  "Deactivate",
                  () => users.setStatus(u.id, "INACTIVE"),
                  "deactivated",
                )}
                {action(
                  "Suspend",
                  () => users.setStatus(u.id, "SUSPENDED"),
                  "suspended",
                )}
              </>
            ) : (
              action(
                "Activate",
                () => users.setStatus(u.id, "ACTIVE"),
                "activated",
                "default",
              )
            )}
          </>
        )}
      </div>
    </Card>
  );
}
