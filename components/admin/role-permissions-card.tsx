"use client";

import { CircleAlert, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LOCKED_ROLE,
  NO_PERMISSION_ROLE,
  PERMISSION_LABELS,
  ROLE_LABELS,
} from "@/config/permissions";
import { errorMessage, permissions, type RoleWithPermissions } from "@/lib/api";

const checkboxGridClass = "grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2";

/* Same layout as RolePermissionsCard while roles load. */
export function RolePermissionsCardSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-4 w-3/5" />
      </CardHeader>
      <CardContent className={checkboxGridClass}>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-4 rounded-sm" />
            <Skeleton className="h-4 w-32" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

/* One role's permissions as checkboxes, saved as a whole set. */
export function RolePermissionsCard({
  role,
  permissionKeys,
}: {
  role: RoleWithPermissions;
  permissionKeys: string[];
}) {
  const id = useId();
  const locked = role.name === LOCKED_ROLE;
  const readOnly = locked || role.name === NO_PERMISSION_ROLE;
  const [saved, setSaved] = useState(role.permissions);
  const [selected, setSelected] = useState(() => new Set(role.permissions));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    selected.size !== saved.length || saved.some((p) => !selected.has(p));
  const roleLabel = ROLE_LABELS[role.name] ?? role.name;

  function toggle(key: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  async function save() {
    setPending(true);
    setError(null);
    try {
      const updated = await permissions.setRolePermissions(role.name, [
        ...selected,
      ]);
      setSaved(updated.permissions);
      setSelected(new Set(updated.permissions));
      toast.success(`${roleLabel} permissions saved`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <h2>{roleLabel}</h2>
          {readOnly && (
            <Badge variant="secondary">
              {locked ? "All permissions" : "No staff permissions"}
            </Badge>
          )}
        </CardTitle>
        {role.description && (
          <CardDescription>{role.description}</CardDescription>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <CircleAlert aria-hidden />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div
          role="group"
          aria-label={`Permissions for ${roleLabel}`}
          className={checkboxGridClass}
        >
          {permissionKeys.map((key) => {
            const checkboxId = `${id}-${key}`;
            return (
              <div key={key} className="flex items-center gap-3">
                <Checkbox
                  id={checkboxId}
                  checked={locked || selected.has(key)}
                  disabled={readOnly || pending}
                  onCheckedChange={() => toggle(key)}
                />
                <Label htmlFor={checkboxId} className="font-normal">
                  {PERMISSION_LABELS[key] ?? key}
                </Label>
              </div>
            );
          })}
        </div>
      </CardContent>

      {!readOnly && (
        <CardFooter className="justify-end gap-2">
          <Button
            variant="ghost"
            disabled={!dirty || pending}
            onClick={() => setSelected(new Set(saved))}
          >
            Reset
          </Button>
          <Button
            disabled={!dirty || pending}
            aria-busy={pending}
            onClick={save}
            className="rounded-full"
          >
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            Save
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
